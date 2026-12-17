import { denyEditing } from "@/lib/access-policy";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { activities, contributions, layers } from "@/db/schema";
import {
  anchorOf,
  fail,
  insideCorregimientoWindow,
  ok,
  parseGeometry,
  readJson,
} from "@/lib/server-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const denied = denyEditing();
  if (denied) return denied;
  const url = new URL(request.url);
  const estado = url.searchParams.get("estado")?.trim();
  const rows = await db
    .select({
      aporte: contributions,
      capa: layers.nombre,
      capaSlug: layers.slug,
      capaColor: layers.color,
      grupo: layers.grupo,
    })
    .from(contributions)
    .innerJoin(layers, eq(layers.id, contributions.layerId))
    .where(estado ? eq(contributions.estado, estado) : sql`true`)
    .orderBy(desc(contributions.createdAt))
    .limit(200);

  return ok({
    aportes: rows.map((row) => ({
      ...row.aporte,
      capa: row.capa,
      capaSlug: row.capaSlug,
      capaColor: row.capaColor,
      grupo: row.grupo,
      anchor: anchorOf(row.aporte.geometry as never),
    })),
  });
}

/** Registro de un aporte (equivalente a POST /api/features pero admitiendo tipos y gestión). */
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
  if (!layerSlug || !nombre) return fail("Capa y nombre son obligatorios");
  const [layer] = await db.select().from(layers).where(eq(layers.slug, layerSlug)).limit(1);
  if (!layer) return fail("La capa no existe", 404);

  const tipo = String(body.tipo ?? "nuevo");
  const geometry = parseGeometry(body.geometry);
  if (tipo !== "gestion" && !geometry) return fail("Se requiere una geometría GeoJSON válida");
  if (geometry && !insideCorregimientoWindow(geometry)) {
    return fail("La geometría queda fuera del corregimiento", 422);
  }
  const rawProperties = (body.properties ?? {}) as Record<string, unknown>;
  const properties = {
    ...rawProperties,
    ...(body.vereda !== undefined ? { vereda: body.vereda ? String(body.vereda) : null } : {}),
  };

  const [aporte] = await db
    .insert(contributions)
    .values({
      layerId: layer.id,
      tipo,
      nombre,
      descripcion: body.descripcion ? String(body.descripcion) : null,
      categoria: body.categoria ? String(body.categoria) : null,
      geometry: (geometry ?? null) as Record<string, unknown> | null,
      properties,
      estado: "pendiente",
      autor: String(body.autor ?? "Anónimo"),
      contacto: body.contacto ? String(body.contacto) : null,
      precision: String(body.precision ?? "aproximada"),
    })
    .returning();

  await db.insert(activities).values({
    accion: "aporte_recibido",
    entidad: "contributions",
    entidadId: String(aporte.id),
    detalle: `Propuesta '${nombre}' (${tipo}) para ${layer.nombre}`,
    actor: aporte.autor ?? "comunidad",
  });

  return ok({ aporte, capa: layer.nombre }, 201);
}
