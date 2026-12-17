import { denyEditing } from "@/lib/access-policy";
import { asc, eq, ilike, inArray, or } from "drizzle-orm";
import { db } from "@/db";
import { activities, contributions, features, layers } from "@/db/schema";
import { getFeatureTaxonomyMap, syncFeatureTaxonomies } from "@/db/taxonomies";
import { deriveTaxonomyValues, type TaxonomyValues } from "@/lib/taxonomy";
import { VEREDAS_OFICIALES } from "@/lib/catalog";
import {
  anchorOf,
  fail,
  insideCorregimientoWindow,
  ok,
  parseGeometry,
  readJson,
  rowToGeoJSON,
} from "@/lib/server-api";

export const dynamic = "force-dynamic";

function selectedValues(url: URL, key: string): string[] {
  return [...new Set((url.searchParams.get(key) ?? "").split(",").map((value) => value.trim()).filter(Boolean))];
}

function matchesTaxonomyFilters(values: TaxonomyValues, filters: TaxonomyValues): boolean {
  return (Object.keys(filters) as (keyof TaxonomyValues)[]).every((key) => {
    const selected = filters[key];
    return !selected.length || selected.some((code) => values[key].includes(code));
  });
}

function taxonomyForFeature(
  featureId: number,
  layerSlug: string,
  properties: Record<string, unknown>,
  taxonomyMap: Map<number, TaxonomyValues>,
): TaxonomyValues {
  return taxonomyMap.get(featureId) ?? deriveTaxonomyValues(layerSlug, properties);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();
  const requested = url.searchParams.get("layers")?.split(",").map((s) => s.trim()).filter(Boolean);
  const vereda = url.searchParams.get("vereda")?.trim();
  const filters: TaxonomyValues = {
    vocaciones: selectedValues(url, "vocaciones"),
    productos: selectedValues(url, "productos"),
    modalidades: selectedValues(url, "modalidades"),
    funciones_red: selectedValues(url, "funciones_red"),
  };

  const allLayers = await db.select().from(layers).where(eq(layers.activa, true)).orderBy(asc(layers.orden));
  const layerById = new Map(allLayers.map((row) => [row.id, row]));
  const targetLayers = requested?.length
    ? allLayers.filter((row) => requested.includes(row.slug))
    : allLayers;

  if (query) {
    const rows = await db
      .select({ feature: features })
      .from(features)
      .where(
        or(
          ilike(features.nombre, `%${query}%`),
          ilike(features.descripcion, `%${query}%`),
          ilike(features.categoria, `%${query}%`),
          ilike(features.vereda, `%${query}%`),
        ),
      )
      .limit(60);
    const taxonomyMap = await getFeatureTaxonomyMap(rows.map(({ feature }) => feature.id));
    const resultados = rows.flatMap(({ feature }) => {
      const layer = layerById.get(feature.layerId);
      if (!layer) return [];
      const properties = feature.properties as Record<string, unknown>;
      const taxonomies = taxonomyForFeature(feature.id, layer?.slug ?? "", properties, taxonomyMap);
      const geo = rowToGeoJSON(feature, layer, taxonomies);
      const featureVereda = String(feature.vereda ?? geo.properties.vereda ?? "");
      if (vereda && vereda !== "todas" && featureVereda !== vereda) return [];
      if (!matchesTaxonomyFilters(taxonomies, filters)) return [];
      const anchor = anchorOf(feature.geometry as never);
      return anchor ? [{ ...geo, anchor }] : [];
    });
    return ok({ tipo: "busqueda", query, resultados });
  }

  if (!targetLayers.length) return ok({ tipo: "capas", capas: {} });

  const rows = await db
    .select({ feature: features })
    .from(features)
    .where(inArray(features.layerId, targetLayers.map((row) => row.id)))
    .orderBy(asc(features.id));
  const taxonomyMap = await getFeatureTaxonomyMap(rows.map(({ feature }) => feature.id));

  const capas: Record<string, { type: string; features: ReturnType<typeof rowToGeoJSON>[] }> = {};
  for (const layer of targetLayers) {
    capas[layer.slug] = { type: "FeatureCollection", features: [] };
  }
  for (const { feature } of rows) {
    const layer = layerById.get(feature.layerId);
    if (!layer) continue;
    const properties = feature.properties as Record<string, unknown>;
    const taxonomies = taxonomyForFeature(feature.id, layer.slug, properties, taxonomyMap);
    if (!matchesTaxonomyFilters(taxonomies, filters)) continue;
    const geo = rowToGeoJSON(feature, layer, taxonomies);
    if (vereda && vereda !== "todas") {
      const featureVereda = String(feature.vereda ?? geo.properties.vereda_referencial ?? "");
      if (featureVereda !== vereda) continue;
    }
    capas[layer.slug].features.push(geo);
  }

  return ok({
    tipo: "capas",
    generado: new Date().toISOString(),
    veredas: VEREDAS_OFICIALES.map((v) => v.vereda ?? v.nombre),
    capas,
  });
}

/** Aporte ciudadano: por defecto crea una propuesta que entra a la cola de moderación. */
export async function POST(request: Request) {
  const denied = denyEditing();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await readJson<Record<string, unknown>>(request);
  } catch {
    return fail("Cuerpo JSON inválido");
  }
  const layerSlug = String(body.layerSlug ?? "").trim();
  const nombre = String(body.nombre ?? "").trim();
  const geometry = parseGeometry(body.geometry);
  if (!layerSlug) return fail("Indique la capa (layerSlug)");
  if (!nombre) return fail("El nombre del lugar es obligatorio");
  if (!geometry) return fail("Geometría GeoJSON inválida (Point, LineString o Polygon)");
  if (!insideCorregimientoWindow(geometry)) {
    return fail("El punto está fuera del área del corregimiento de San Sebastián de Palmitas", 422);
  }

  const [layer] = await db.select().from(layers).where(eq(layers.slug, layerSlug)).limit(1);
  if (!layer) return fail("La capa no existe", 404);

  const anchor = anchorOf(geometry);
  const vereda = String(body.vereda ?? "").trim() || null;
  const precision = String(body.precision ?? "aproximada");
  const autor = String(body.autor ?? "Anónimo").trim();
  const descripcion = body.descripcion ? String(body.descripcion) : null;
  const categoria = body.categoria ? String(body.categoria) : null;
  const rawProperties = (body.properties ?? {}) as Record<string, unknown>;
  const taxonomyValues = deriveTaxonomyValues(layer.slug, rawProperties);
  const properties = {
    ...rawProperties,
    ...taxonomyValues,
    ...(vereda ? { vereda } : {}),
  };

  const publicarDirecto = body.publicarDirecto === true;

  if (publicarDirecto) {
    const [created] = await db
      .insert(features)
      .values({
        layerId: layer.id,
        sourceKey: `local-${Date.now()}-${Math.round(Math.random() * 1e6)}`,
        nombre,
        descripcion,
        categoria,
        vereda,
        geometry: geometry as Record<string, unknown>,
        properties: { ...properties, creado_por: autor },
        estado: "por_verificar",
        precision,
        lon: anchor?.lon ?? null,
        lat: anchor?.lat ?? null,
        fuente: "Aporte directo en el visor",
        aportadoPor: autor,
      })
      .returning();
    await syncFeatureTaxonomies(created.id, layer.slug, properties, "comunidad");
    await db.insert(activities).values({
      accion: "objeto_publicado",
      entidad: "features",
      entidadId: String(created.id),
      detalle: `'${nombre}' publicado directamente en la capa ${layer.nombre}`,
      actor: autor,
    });
    return ok({ modo: "publicado", feature: rowToGeoJSON(created, layer, taxonomyValues) }, 201);
  }

  const [contribution] = await db
    .insert(contributions)
    .values({
      layerId: layer.id,
      tipo: "nuevo",
      nombre,
      descripcion,
      categoria,
      geometry: geometry as Record<string, unknown>,
      properties,
      estado: "pendiente",
      autor,
      contacto: body.contacto ? String(body.contacto) : null,
      precision,
    })
    .returning();

  await db.insert(activities).values({
    accion: "aporte_recibido",
    entidad: "contributions",
    entidadId: String(contribution.id),
    detalle: `Propuesta '${nombre}' para la capa ${layer.nombre} enviada por ${autor}`,
    actor: autor,
  });

  return ok(
    {
      modo: "propuesta",
      aporte: contribution,
      mensaje:
        "Gracias. Su aporte quedó en la cola de moderación y se publicará cuando un moderador lo verifique.",
      capa: layer.nombre,
      vereda,
    },
    201,
  );
}
