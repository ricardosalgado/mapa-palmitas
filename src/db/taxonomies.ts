import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { featureTaxonomies, features, layers, taxonomyTerms } from "@/db/schema";
import {
  deriveTaxonomyValues,
  EMPTY_TAXONOMY_VALUES,
  TAXONOMY_TERMS,
  taxonomyPropertiesPresent,
  type TaxonomyProperty,
  type TaxonomyValues,
} from "@/lib/taxonomy";

const PROPERTY_BY_SCHEME: Record<string, TaxonomyProperty> = {
  vocation: "vocaciones",
  product: "productos",
  modality: "modalidades",
  network_function: "funciones_red",
};

let taxonomyTermIdCache: Promise<Map<string, number>> | null = null;

function getTaxonomyTermIdMap(): Promise<Map<string, number>> {
  if (!taxonomyTermIdCache) {
    taxonomyTermIdCache = db
      .select({ id: taxonomyTerms.id, scheme: taxonomyTerms.esquema, code: taxonomyTerms.codigo })
      .from(taxonomyTerms)
      .then((terms) => new Map(terms.map((term) => [`${term.scheme}:${term.code}`, term.id])));
  }
  return taxonomyTermIdCache;
}

/** Seed idempotente del catálogo de términos controlados. */
export async function ensureTaxonomyCatalog(): Promise<void> {
  await db
    .insert(taxonomyTerms)
    .values(
      TAXONOMY_TERMS.map((term) => ({
        esquema: term.scheme,
        codigo: term.code,
        etiqueta: term.label,
        descripcion: term.description,
        orden: term.order,
        activo: true,
      })),
    )
    .onConflictDoNothing({ target: [taxonomyTerms.esquema, taxonomyTerms.codigo] });
  taxonomyTermIdCache = null;
}

/** Lee las etiquetas normalizadas de un conjunto de entidades en una consulta. */
export async function getFeatureTaxonomyMap(featureIds: number[]): Promise<Map<number, TaxonomyValues>> {
  if (!featureIds.length) return new Map();
  const rows = await db
    .select({
      featureId: featureTaxonomies.featureId,
      scheme: taxonomyTerms.esquema,
      code: taxonomyTerms.codigo,
    })
    .from(featureTaxonomies)
    .innerJoin(taxonomyTerms, eq(featureTaxonomies.termId, taxonomyTerms.id))
    .where(inArray(featureTaxonomies.featureId, featureIds))
    .orderBy(asc(taxonomyTerms.orden), asc(taxonomyTerms.codigo));

  const result = new Map<number, TaxonomyValues>();
  for (const row of rows) {
    const property = PROPERTY_BY_SCHEME[row.scheme];
    if (!property) continue;
    const values = result.get(row.featureId) ?? {
      vocaciones: [...EMPTY_TAXONOMY_VALUES.vocaciones],
      productos: [...EMPTY_TAXONOMY_VALUES.productos],
      modalidades: [...EMPTY_TAXONOMY_VALUES.modalidades],
      funciones_red: [...EMPTY_TAXONOMY_VALUES.funciones_red],
    };
    if (!values[property].includes(row.code)) values[property].push(row.code);
    result.set(row.featureId, values);
  }
  return result;
}

/**
 * Sincroniza las etiquetas relacionales con sus arrays GeoJSON. Las fuentes
 * externas pueden retirar asignaciones automáticas obsoletas, pero conservan
 * las relaciones curatoriales o moderadas.
 */
export async function syncFeatureTaxonomies(
  featureId: number,
  layerSlug: string,
  properties: Record<string, unknown> | null | undefined,
  origin = "importado",
): Promise<TaxonomyValues> {
  const values = deriveTaxonomyValues(layerSlug, properties);
  const idByKey = await getTaxonomyTermIdMap();
  const verificationStatus = origin === "comunidad"
    ? "pendiente"
    : origin === "moderado"
      ? "verificado_por_moderacion"
      : "no_verificado";
  const assignments = Object.entries(values).flatMap(([property, codes]) =>
    codes.flatMap((code) => {
      const termDef = TAXONOMY_TERMS.find((term) => term.property === property && term.code === code);
      const termId = termDef ? idByKey.get(`${termDef.scheme}:${code}`) : undefined;
      return termId
        ? [{ featureId, termId, origen: origin, estadoVerificacion: verificationStatus }]
        : [];
    }),
  );

  if (origin === "importado") {
    // Una sincronización de fuente no debe borrar asignaciones curatoriales.
    // Solo reemplaza las relaciones automáticas previas (importado/inferido).
    const existing = await db
      .select({ id: featureTaxonomies.id, termId: featureTaxonomies.termId, origin: featureTaxonomies.origen })
      .from(featureTaxonomies)
      .where(eq(featureTaxonomies.featureId, featureId));
    const desiredTermIds = new Set(assignments.map((row) => row.termId));
    const staleAutomaticIds = existing
      .filter((row) => ["importado", "inferido"].includes(row.origin) && !desiredTermIds.has(row.termId))
      .map((row) => row.id);

    await db.transaction(async (tx) => {
      if (staleAutomaticIds.length) {
        await tx.delete(featureTaxonomies).where(inArray(featureTaxonomies.id, staleAutomaticIds));
      }
      if (assignments.length) {
        await tx.insert(featureTaxonomies).values(assignments).onConflictDoNothing();
      }
    });
  } else {
    await db.transaction(async (tx) => {
      await tx.delete(featureTaxonomies).where(eq(featureTaxonomies.featureId, featureId));
      if (assignments.length) {
        await tx.insert(featureTaxonomies).values(assignments).onConflictDoNothing();
      }
    });
  }
  return values;
}

/**
 * Migración idempotente de features existentes. Añade etiquetas conservadoras
 * al vocabulario nuevo sin alterar geometrías, IDs ni capas heredadas.
 */
export async function backfillFeatureTaxonomies(): Promise<void> {
  const [rows, terms] = await Promise.all([
    db
      .select({
        featureId: features.id,
        layerSlug: layers.slug,
        properties: features.properties,
        categoria: features.categoria,
      })
      .from(features)
      .innerJoin(layers, eq(features.layerId, layers.id)),
    db.select().from(taxonomyTerms),
  ]);
  if (!rows.length || !terms.length) return;

  const idByKey = new Map(terms.map((term) => [`${term.esquema}:${term.codigo}`, term.id]));
  const assignments: {
    featureId: number;
    termId: number;
    origen: string;
    estadoVerificacion: string;
  }[] = [];

  for (const row of rows) {
    const properties = {
      ...(row.properties as Record<string, unknown>),
      ...(row.categoria ? { categoria: row.categoria } : {}),
    };
    const values = deriveTaxonomyValues(row.layerSlug, properties);
    const origin = taxonomyPropertiesPresent(properties) ? "importado" : "inferido";
    for (const [property, codes] of Object.entries(values)) {
      for (const code of codes) {
        const termDef = TAXONOMY_TERMS.find((term) => term.property === property && term.code === code);
        const termId = termDef ? idByKey.get(`${termDef.scheme}:${code}`) : undefined;
        if (termId) {
          assignments.push({
            featureId: row.featureId,
            termId,
            origen: origin,
            estadoVerificacion: "no_verificado",
          });
        }
      }
    }
  }

  const featureIds = rows.map((row) => row.featureId);
  const existing = await db
    .select({ featureId: featureTaxonomies.featureId, termId: featureTaxonomies.termId })
    .from(featureTaxonomies)
    .where(inArray(featureTaxonomies.featureId, featureIds));
  const existingKeys = new Set(existing.map((row) => `${row.featureId}:${row.termId}`));
  const missing = assignments.filter((row) => !existingKeys.has(`${row.featureId}:${row.termId}`));

  // El backfill es estrictamente aditivo: no borra relaciones curadas que aún
  // no estén reflejadas en las propiedades JSONB heredadas.
  for (let index = 0; index < missing.length; index += 500) {
    await db
      .insert(featureTaxonomies)
      .values(missing.slice(index, index + 500))
      .onConflictDoNothing({ target: [featureTaxonomies.featureId, featureTaxonomies.termId] });
  }
}
