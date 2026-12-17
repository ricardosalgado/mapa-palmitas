import { denyEditing } from "@/lib/access-policy";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { activities, sources } from "@/db/schema";
import { fail, ok, readJson } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const tipo = new URL(request.url).searchParams.get("tipo");
  const rows = await db
    .select()
    .from(sources)
    .where(tipo ? eq(sources.tipo, tipo) : undefined)
    .orderBy(asc(sources.prioridad), asc(sources.nombre));
  return ok({ fuentes: rows });
}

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
  const url = String(body.url ?? "").trim();
  if (!nombre || !url) return fail("nombre y url son obligatorios");

  const [created] = await db
    .insert(sources)
    .values({
      nombre,
      url,
      tipo: String(body.tipo ?? "dato"),
      descripcion: body.descripcion ? String(body.descripcion) : null,
      aprovechamiento: body.aprovechamiento ? String(body.aprovechamiento) : null,
      licencia: body.licencia ? String(body.licencia) : null,
      formato: body.formato ? String(body.formato) : null,
      prioridad: Number(body.prioridad ?? 3),
    })
    .onConflictDoNothing()
    .returning();

  if (!created) return fail("Esa fuente ya está registrada", 409);
  await db.insert(activities).values({
    accion: "fuente_registrada",
    entidad: "sources",
    entidadId: String(created.id),
    detalle: `Nueva fuente/repositorio: ${nombre}`,
    actor: String(body.actor ?? "investigador"),
  });
  return ok({ fuente: created }, 201);
}
