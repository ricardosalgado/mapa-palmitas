import { denyEditing } from "@/lib/access-policy";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { getFeatureTaxonomyMap, syncFeatureTaxonomies } from "@/db/taxonomies";
import { activities, contributions, features, layers } from "@/db/schema";
import { deriveTaxonomyValues } from "@/lib/taxonomy";
import { anchorOf, fail, ok, readJson, rowToGeoJSON, type Geometry } from "@/lib/server-api";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, ctx: Ctx) {
  const denied = denyEditing();
  if (denied) return denied;
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return fail("id inválido");

  let body: Record<string, unknown>;
  try {
    body = await readJson<Record<string, unknown>>(request);
  } catch {
    return fail("Cuerpo JSON inválido");
  }
  const estado = String(body.estado ?? "").trim();
  if (!["aprobada", "rechazada", "pendiente"].includes(estado)) {
    return fail("estado debe ser 'aprobada', 'rechazada' o 'pendiente'");
  }

  const [aporte] = await db.select().from(contributions).where(eq(contributions.id, numeric)).limit(1);
  if (!aporte) return fail("Aporte no encontrado", 404);
  const [layer] = await db.select().from(layers).where(eq(layers.id, aporte.layerId)).limit(1);
  if (!layer) return fail("Capa no encontrada", 404);

  const revisor = String(body.revisor ?? "moderador");
  const nota = body.notaModeracion ? String(body.notaModeracion) : null;
  let publicado: ReturnType<typeof rowToGeoJSON> | null = null;
  let eliminado = false;

  if (estado === "aprobada") {
    const geometry = (aporte.geometry ?? null) as Geometry | null;
    const props = (aporte.properties ?? {}) as Record<string, unknown>;
    const estadoObjeto = String(body.estadoObjeto ?? "por_verificar");

    if (aporte.tipo === "eliminacion" && props.feature_id) {
      const targetId = Number(props.feature_id);
      if (!Number.isSafeInteger(targetId) || targetId <= 0) return fail("feature_id inválido", 422);
      const [deletedFeature] = await db
        .delete(features)
        .where(and(eq(features.id, targetId), eq(features.layerId, layer.id)))
        .returning({ id: features.id });
      if (!deletedFeature) return fail("El objeto a retirar no existe en la capa indicada", 409);
      eliminado = true;
    } else if (geometry) {
      const anchor = anchorOf(geometry);
      const osmId = typeof props.osm_id === "string" ? props.osm_id : null;
      const rawFeatureId = props.feature_id;
      const hasFeatureId = rawFeatureId !== undefined && rawFeatureId !== null && String(rawFeatureId).trim() !== "";
      let existente: (typeof features.$inferSelect)[] = [];

      if (hasFeatureId) {
        const targetId = Number(rawFeatureId);
        if (!Number.isSafeInteger(targetId) || targetId <= 0) return fail("feature_id inválido", 422);
        existente = await db
          .select()
          .from(features)
          .where(and(eq(features.id, targetId), eq(features.layerId, layer.id)))
          .limit(1);
        if (!existente.length) return fail("El objeto a corregir no existe en la capa indicada", 409);
      } else if (osmId) {
        existente = await db
          .select()
          .from(features)
          .where(and(eq(features.layerId, layer.id), eq(features.sourceKey, osmId)))
          .limit(1);
      }

      if (existente.length) {
        const existingTaxonomies = (await getFeatureTaxonomyMap([existente[0].id])).get(existente[0].id);
        const mergedProperties = {
          ...(existente[0].properties as object),
          ...(existingTaxonomies ?? {}),
          ...props,
          enriquecido_por: aporte.autor,
        } as Record<string, unknown>;
        const taxonomyValues = deriveTaxonomyValues(layer.slug, mergedProperties);
        const properties = { ...mergedProperties, ...taxonomyValues };
        const [updated] = await db
          .update(features)
          .set({
            nombre: aporte.nombre,
            descripcion: aporte.descripcion ?? existente[0].descripcion,
            categoria: aporte.categoria ?? existente[0].categoria,
            estado: estadoObjeto,
            precision: aporte.precision,
            vereda: Object.prototype.hasOwnProperty.call(props, "vereda")
              ? (props.vereda ? String(props.vereda) : null)
              : existente[0].vereda,
            geometry: geometry as Record<string, unknown>,
            lon: anchor?.lon ?? null,
            lat: anchor?.lat ?? null,
            properties,
            updatedAt: new Date(),
          })
          .where(eq(features.id, existente[0].id))
          .returning();
        const updatedTaxonomies = await syncFeatureTaxonomies(updated.id, layer.slug, properties, "moderado");
        publicado = rowToGeoJSON(updated, layer, updatedTaxonomies);
      } else {
        const taxonomyValues = deriveTaxonomyValues(layer.slug, props);
        const properties = { ...props, ...taxonomyValues, aporte_id: aporte.id };
        const [created] = await db
          .insert(features)
          .values({
            layerId: layer.id,
            sourceKey: osmId ?? `aporte-${aporte.id}`,
            nombre: aporte.nombre,
            descripcion: aporte.descripcion,
            categoria: aporte.categoria,
            vereda: props.vereda ? String(props.vereda) : null,
            geometry: geometry as Record<string, unknown>,
            properties,
            estado: estadoObjeto,
            precision: aporte.precision,
            lon: anchor?.lon ?? null,
            lat: anchor?.lat ?? null,
            fuente: `Aporte de ${aporte.autor ?? "la comunidad"} (moderado por ${revisor})`,
            aportadoPor: aporte.autor ?? "comunidad",
          })
          .returning();
        const createdTaxonomies = await syncFeatureTaxonomies(created.id, layer.slug, properties, "moderado");
        publicado = rowToGeoJSON(created, layer, createdTaxonomies);
      }
    }

    if (publicado) {
      await db
        .update(contributions)
        .set({ featureId: Number(String(publicado.properties.feature_id)) })
        .where(eq(contributions.id, numeric));
    }
  }

  const [updated] = await db
    .update(contributions)
    .set({ estado, notaModeracion: nota, revisor, resolvedAt: new Date() })
    .where(eq(contributions.id, numeric))
    .returning();

  await db.insert(activities).values({
    accion: estado === "aprobada" ? "aporte_aprobado" : estado === "rechazada" ? "aporte_rechazado" : "aporte_reabierto",
    entidad: "contributions",
    entidadId: String(numeric),
    detalle: `'${aporte.nombre}' ${estado}${publicado ? ` -> publicada en ${layer.nombre}` : ""}${eliminado ? " -> objeto retirado" : ""}`,
    actor: revisor,
  });

  return ok({ aporte: updated, publicado, eliminado, capa: layer.nombre });
}

export async function DELETE(_request: Request, ctx: Ctx) {
  const denied = denyEditing();
  if (denied) return denied;
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return fail("id inválido");
  await db.delete(contributions).where(eq(contributions.id, numeric));
  return ok({ eliminado: numeric });
}
