import { denyEditing } from "@/lib/access-policy";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { backfillFeatureTaxonomies } from "@/db/taxonomies";
import { activities, features, importBatches, layers } from "@/db/schema";
import { LAYERS } from "@/lib/catalog";
import { geometryAnchor, readLayerFile } from "@/lib/geo";
import { anchorOf, fail, ok, strOrNull } from "@/lib/server-api";

export const dynamic = "force-dynamic";

/**
 * Re-sincronización desde los archivos GeoJSON generados por scripts/import-osm.py.
 * Es idempotente (upsert por layer_id + source_key) y deja bitácora.
 */
export async function POST(request: Request) {
  const denied = denyEditing();
  if (denied) return denied;
  const actor = new URL(request.url).searchParams.get("actor") ?? "agente-de-datos";
  const allLayers = await db.select().from(layers);
  const bySlug = new Map(allLayers.map((row) => [row.slug, row]));
  const detalle: { capa: string; creados: number; actualizados: number }[] = [];

  for (const def of LAYERS) {
    if (!def.osmFile) continue;
    const layer = bySlug.get(def.slug);
    if (!layer) continue;
    const fileFeatures = readLayerFile(def.osmFile);
    let creados = 0;
    let actualizados = 0;

    for (const [index, feature] of fileFeatures.entries()) {
      const props = (feature.properties ?? {}) as Record<string, unknown>;
      const geometry = feature.geometry as Record<string, unknown> | null;
      if (!geometry) continue;
      const anchor = geometryAnchor(feature.geometry as never) ?? anchorOf(geometry as never);
      const sourceKey = String(props.osm_id ?? `osm-${def.slug}-${index}`);
      const nombre = strOrNull(props.nombre) ?? `Objeto ${index + 1}`;
      const existente = await db
        .select({ id: features.id })
        .from(features)
        .where(and(eq(features.layerId, layer.id), eq(features.sourceKey, sourceKey)))
        .limit(1);
      const values = {
        layerId: layer.id,
        sourceKey,
        nombre,
        descripcion: strOrNull(props.descripcion),
        categoria: strOrNull(props.categoria),
        vereda: strOrNull(props.vereda),
        geometry,
        properties: props,
        estado: strOrNull(props.estado) ?? "publicado",
        precision: "exacta",
        lon: anchor?.lon ?? null,
        lat: anchor?.lat ?? null,
        fuente: strOrNull(props.fuente) ?? "OpenStreetMap",
        fuenteUrl: strOrNull(props.fuente_url),
        aportadoPor: "Comunidad OpenStreetMap (ODbL)",
      };
      if (existente.length) {
        await db.update(features).set({ ...values, updatedAt: new Date() }).where(eq(features.id, existente[0].id));
        actualizados += 1;
      } else {
        await db.insert(features).values(values);
        creados += 1;
      }
    }
    if (creados || actualizados) {
      detalle.push({ capa: def.slug, creados, actualizados });
      await db.insert(importBatches).values({
        layerId: layer.id,
        fuente: "scripts/import-osm.py (sincronización Overpass)",
        detalle: `${creados} nuevos, ${actualizados} actualizados en '${def.nombre}'`,
        totalFeatures: fileFeatures.length,
        creados,
        actualizados,
        actor,
      });
    }
  }

  await backfillFeatureTaxonomies();

  const totalCreados = detalle.reduce((a, d) => a + d.creados, 0);
  const totalActualizados = detalle.reduce((a, d) => a + d.actualizados, 0);
  await db.insert(activities).values({
    accion: "sincronizacion_osm",
    entidad: "features",
    detalle: `Sincronización OSM: ${totalCreados} nuevos y ${totalActualizados} actualizados en ${detalle.length} capas`,
    actor,
  });

  if (!detalle.length) return fail("No hay archivos GeoJSON en data/osm/. Ejecute scripts/import-osm.py primero.", 422);
  return ok({ detalle, totalCreados, totalActualizados });
}
