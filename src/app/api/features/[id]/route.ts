import { denyEditing } from "@/lib/access-policy";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { getFeatureTaxonomyMap, syncFeatureTaxonomies } from "@/db/taxonomies";
import { activities, features, layers } from "@/db/schema";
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

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_request: Request, ctx: Ctx) {
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return fail("id inválido");
  const [row] = await db.select().from(features).where(eq(features.id, numeric)).limit(1);
  if (!row) return fail("Objeto no encontrado", 404);
  const [layer] = await db.select().from(layers).where(eq(layers.id, row.layerId)).limit(1);
  if (!layer?.activa) return fail("Objeto no encontrado", 404);
  const taxonomies = (await getFeatureTaxonomyMap([row.id])).get(row.id);
  return ok({ feature: rowToGeoJSON(row, layer ?? null, taxonomies) });
}

export async function PATCH(request: Request, ctx: Ctx) {
  const denied = denyEditing();
  if (denied) return denied;
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return fail("id inválido");
  const [row] = await db.select().from(features).where(eq(features.id, numeric)).limit(1);
  if (!row) return fail("Objeto no encontrado", 404);

  let body: Record<string, unknown>;
  try {
    body = await readJson<Record<string, unknown>>(request);
  } catch {
    return fail("Cuerpo JSON inválido");
  }

  const geometry = body.geometry ? parseGeometry(body.geometry) : null;
  if (body.geometry && !geometry) return fail("Geometría GeoJSON inválida");
  if (geometry && !insideCorregimientoWindow(geometry)) {
    return fail("La geometría queda fuera del área del corregimiento", 422);
  }
  const anchor = anchorOf(geometry ?? (row.geometry as never));
  const currentTaxonomies = (await getFeatureTaxonomyMap([row.id])).get(row.id);

  const patch: Record<string, unknown> = { updatedAt: new Date() };
  if (typeof body.nombre === "string" && body.nombre.trim()) patch.nombre = body.nombre.trim();
  if (body.descripcion !== undefined) patch.descripcion = body.descripcion ? String(body.descripcion) : null;
  if (body.categoria !== undefined) patch.categoria = body.categoria ? String(body.categoria) : null;
  if (body.vereda !== undefined) patch.vereda = body.vereda ? String(body.vereda) : null;
  if (typeof body.estado === "string") patch.estado = body.estado;
  if (typeof body.precision === "string") patch.precision = body.precision;
  if (typeof body.fuente === "string") patch.fuente = body.fuente;
  if (body.geometry && geometry) {
    patch.geometry = geometry;
    patch.lon = anchor?.lon ?? null;
    patch.lat = anchor?.lat ?? null;
  }
  if (body.properties && typeof body.properties === "object") {
    patch.properties = {
      ...(row.properties as object),
      ...(currentTaxonomies ?? {}),
      ...(body.properties as object),
    };
  }

  const [updated] = await db.update(features).set(patch).where(eq(features.id, numeric)).returning();
  const [layer] = await db.select().from(layers).where(eq(layers.id, updated.layerId)).limit(1);
  const taxonomyValues = body.properties && typeof body.properties === "object"
    ? await syncFeatureTaxonomies(updated.id, layer?.slug ?? "", updated.properties as Record<string, unknown>, "editor")
    : currentTaxonomies;
  await db.insert(activities).values({
    accion: "objeto_actualizado",
    entidad: "features",
    entidadId: String(updated.id),
    detalle: `'${updated.nombre}' actualizado (${Object.keys(patch).join(", ")})`,
    actor: String(body.actor ?? "editor"),
  });
  return ok({ feature: rowToGeoJSON(updated, layer ?? null, taxonomyValues) });
}

export async function DELETE(request: Request, ctx: Ctx) {
  const denied = denyEditing();
  if (denied) return denied;
  const { id } = await ctx.params;
  const numeric = Number(id);
  if (!Number.isFinite(numeric)) return fail("id inválido");
  const [row] = await db.select().from(features).where(eq(features.id, numeric)).limit(1);
  if (!row) return fail("Objeto no encontrado", 404);
  await db.delete(features).where(eq(features.id, numeric));
  await db.insert(activities).values({
    accion: "objeto_eliminado",
    entidad: "features",
    entidadId: String(numeric),
    detalle: `'${row.nombre}' retirado del mapa`,
    actor: String(new URL(request.url).searchParams.get("actor") ?? "moderador"),
  });
  return ok({ eliminado: numeric, nombre: row.nombre });
}
