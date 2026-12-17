import { denyEditing } from "@/lib/access-policy";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { activities, contributions, features, layers } from "@/db/schema";
import { GROUPS } from "@/lib/catalog";
import { fail, ok, readJson } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select({
      layer: layers,
      total: sql<number>`count(${features.id})::int`,
      verificados: sql<number>`count(*) filter (where ${features.estado} = 'verificado_osm')::int`,
      porVerificar: sql<number>`count(*) filter (where ${features.estado} = 'por_verificar')::int`,
      pendientes: sql<number>`(select count(*)::int from ${contributions} c where c.layer_id = ${layers.id} and c.estado = 'pendiente')`,
    })
    .from(layers)
    .leftJoin(features, eq(features.layerId, layers.id))
    .where(eq(layers.activa, true))
    .groupBy(layers.id)
    .orderBy(layers.orden);

  return ok({
    grupos: GROUPS,
    capas: rows.map((row) => ({
      ...row.layer,
      estadisticas: {
        total: row.total ?? 0,
        verificados: row.verificados ?? 0,
        porVerificar: row.porVerificar ?? 0,
        aportesPendientes: row.pendientes ?? 0,
      },
    })),
  });
}

/** Creación de una capa nueva (tema agregable en caliente desde el visor). */
export async function POST(request: Request) {
  const denied = denyEditing();
  if (denied) return denied;
  let body: Record<string, unknown>;
  try {
    body = await readJson<Record<string, unknown>>(request);
  } catch {
    return fail("Cuerpo JSON inválido");
  }
  const nombre = String(body.nombre ?? "").trim();
  const slugPropuesto = String(body.slug ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  if (!nombre) return fail("El nombre de la capa es obligatorio");
  const slug = slugPropuesto || nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const grupo = String(body.grupo ?? "otros");
  const geometrias = Array.isArray(body.geometrias)
    ? (body.geometrias as string[]).filter((g) => ["Point", "LineString", "Polygon"].includes(g))
    : ["Point"];
  if (!geometrias.length) return fail("Indique al menos un tipo de geometría válido");
  const existente = await db.select().from(layers).where(eq(layers.slug, slug)).limit(1);
  if (existente.length) return fail(`Ya existe una capa con el slug '${slug}'`, 409);

  const maxOrden = await db.select({ m: sql<number>`coalesce(max(${layers.orden}), 0)::int` }).from(layers);

  const [created] = await db
    .insert(layers)
    .values({
      slug,
      nombre,
      descripcion: body.descripcion ? String(body.descripcion) : null,
      grupo,
      geometrias,
      color: String(body.color ?? "#56cfe1"),
      icono: String(body.icono ?? "circle"),
      orden: (maxOrden[0]?.m ?? 0) + 10,
      visiblePorDefecto: true,
      editable: true,
      fuente: body.fuente ? String(body.fuente) : "Creada por la comunidad del mapa",
      licencia: body.licencia ? String(body.licencia) : "CC BY-SA 4.0",
    })
    .returning();

  await db.insert(activities).values({
    accion: "capa_creada",
    entidad: "layers",
    entidadId: String(created.id),
    detalle: `Nueva capa '${nombre}' (${slug}) creada por ${String(body.actor ?? "usuario")}`,
    actor: String(body.actor ?? "usuario"),
  });

  return ok({ capa: created }, 201);
}
