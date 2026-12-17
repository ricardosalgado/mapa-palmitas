import { denyEditing } from "@/lib/access-policy";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { syncFeatureTaxonomies } from "@/db/taxonomies";
import { activities, features, importBatches, layers } from "@/db/schema";
import { GROUPS } from "@/lib/catalog";
import { deriveTaxonomyValues } from "@/lib/taxonomy";
import {
  anchorOf,
  fail,
  insideCorregimientoWindow,
  ok,
  parseGeometry,
  pickName,
  readJson,
  sourceKeyFor,
  strOrNull,
} from "@/lib/server-api";

export const dynamic = "force-dynamic";

type IncomingFeature = {
  type?: string;
  properties?: Record<string, unknown>;
  geometry?: unknown;
};

/**
 * Importador universal GeoJSON: permite alimentar cualquier capa existente
 * (o crear una nueva) con datos de GeoMedellín, ArcGIS Hub, uMap, QGIS, GPS, etc.
 */
export async function POST(request: Request) {
  const denied = denyEditing();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await readJson<Record<string, unknown>>(request);
  } catch {
    return fail("Cuerpo JSON inválido");
  }

  const fuente = String(body.fuente ?? "Importación GeoJSON");
  const actor = String(body.actor ?? "administrador");
  const estado = String(body.estado ?? "publicado");
  const raw = body.geojson;
  const incoming: IncomingFeature[] = Array.isArray(raw)
    ? (raw as IncomingFeature[])
    : raw && typeof raw === "object" && Array.isArray((raw as { features?: unknown }).features)
      ? ((raw as { features: IncomingFeature[] }).features)
      : [];
  if (!incoming.length) return fail("No se recibieron features GeoJSON (se esperaba FeatureCollection)");

  let layerSlug = String(body.layerSlug ?? "").trim();
  let layer = layerSlug ? await db.select().from(layers).where(eq(layers.slug, layerSlug)).limit(1) : [];

  if (!layer.length) {
    const nueva = (body.nuevaCapa ?? {}) as Record<string, unknown>;
    const nombre = String(nueva.nombre ?? body.nombreCapa ?? "").trim();
    if (!nombre) {
      return fail(
        "La capa indicada no existe. Envíe 'nuevaCapa' con al menos { nombre } para crearla en el mismo proceso.",
        422,
      );
    }
    const slug = String(nueva.slug ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const grupo = String(nueva.grupo ?? "otros");
    if (!GROUPS.some((g) => g.id === grupo) && grupo !== "otros") {
      return fail(`Grupo inválido: ${grupo}`);
    }
    const geometryTypes = new Set<string>();
    for (const feature of incoming) {
      const geometry = parseGeometry(feature?.geometry);
      if (geometry) geometryTypes.add(geometry.type);
    }
    const created = await db
      .insert(layers)
      .values({
        slug,
        nombre,
        descripcion: nueva.descripcion ? String(nueva.descripcion) : `Capa creada al importar desde ${fuente}`,
        grupo,
        geometrias: [...geometryTypes].length ? [...geometryTypes] : ["Point"],
        color: String(nueva.color ?? "#56cfe1"),
        icono: String(nueva.icono ?? "circle"),
        orden: 500,
        visiblePorDefecto: true,
        editable: true,
        fuente,
        licencia: String(nueva.licencia ?? "CC BY-SA 4.0"),
      })
      .returning();
    layer = created;
    layerSlug = created[0].slug;
  }

  const target = layer[0];
  let creados = 0;
  let actualizados = 0;
  let rechazados = 0;
  const motivos: string[] = [];

  for (const [index, feature] of incoming.entries()) {
    const geometry = parseGeometry(feature?.geometry);
    if (!geometry) {
      rechazados += 1;
      motivos.push(`#${index + 1}: geometría inválida`);
      continue;
    }
    if (!insideCorregimientoWindow(geometry)) {
      rechazados += 1;
      motivos.push(`#${index + 1}: fuera del área del corregimiento`);
      continue;
    }
    const properties = (feature.properties ?? {}) as Record<string, unknown>;
    const nombre = pickName(properties, index);
    const sourceKey = sourceKeyFor(properties, geometry, nombre);
    const anchor = anchorOf(geometry);
    const taxonomyValues = deriveTaxonomyValues(target.slug, properties);
    const normalizedProperties = { ...properties, ...taxonomyValues, importado_de: fuente };
    const values = {
      layerId: target.id,
      sourceKey,
      nombre,
      descripcion: strOrNull(properties.descripcion ?? properties.description),
      categoria: strOrNull(properties.categoria ?? properties.category),
      vereda: strOrNull(properties.vereda),
      geometry: geometry as Record<string, unknown>,
      properties: normalizedProperties,
      estado,
      precision: String(properties.precision ?? "importada"),
      lon: anchor?.lon ?? null,
      lat: anchor?.lat ?? null,
      fuente,
      fuenteUrl: strOrNull(properties.fuente_url),
      aportadoPor: actor,
    };
    const result = await db
      .insert(features)
      .values(values)
      .onConflictDoUpdate({
        target: [features.layerId, features.sourceKey],
        set: {
          nombre: values.nombre,
          descripcion: values.descripcion,
          categoria: values.categoria,
          vereda: values.vereda,
          geometry: values.geometry,
          properties: values.properties,
          estado: values.estado,
          precision: values.precision,
          lon: values.lon,
          lat: values.lat,
          fuente: values.fuente,
          fuenteUrl: values.fuenteUrl,
          aportadoPor: values.aportadoPor,
          updatedAt: new Date(),
        },
      })
      .returning({ id: features.id, createdAt: features.createdAt, updatedAt: features.updatedAt });
    const row = result[0];
    if (row) await syncFeatureTaxonomies(row.id, target.slug, normalizedProperties, "importado");
    if (row && row.createdAt.getTime() === row.updatedAt.getTime()) creados += 1;
    else actualizados += 1;
  }

  await db.insert(importBatches).values({
    layerId: target.id,
    fuente,
    detalle: `${creados} nuevos, ${actualizados} actualizados, ${rechazados} rechazados`,
    totalFeatures: incoming.length,
    creados,
    actualizados,
    actor,
  });
  await db.insert(activities).values({
    accion: "importacion",
    entidad: "layers",
    entidadId: String(target.id),
    detalle: `Importación de ${incoming.length} objetos a '${target.nombre}' desde ${fuente}`,
    actor,
  });

  return ok({
    capa: target,
    resumen: { recibidos: incoming.length, creados, actualizados, rechazados },
    motivosRechazo: motivos.slice(0, 20),
  });
}
