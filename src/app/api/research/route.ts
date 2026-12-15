import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { features, layers, sources } from "@/db/schema";
import { BASEMAPS, DEM_SOURCE, MAP_CENTER, RESEARCH } from "@/lib/catalog";
import { ok } from "@/lib/server-api";

export const dynamic = "force-dynamic";

/** Entrega el informe de investigación y el estado actual del inventario cartográfico. */
export async function GET() {
  await ensureSeeded();
  const capas = await db.select({ slug: layers.slug, nombre: layers.nombre, grupo: layers.grupo }).from(layers);
  const totalFuentes = await db.select({ n: sql<number>`count(*)::int` }).from(sources);
  const totalObjetos = await db.select({ n: sql<number>`count(*)::int` }).from(features);

  return ok({
    informe: RESEARCH,
    estadoActual: {
      capas: capas.length,
      fuentesRegistradas: totalFuentes[0]?.n ?? 0,
      objetosEnMapa: totalObjetos[0]?.n ?? 0,
    },
    visor: { basemaps: BASEMAPS.map((b) => ({ id: b.id, nombre: b.nombre })), dem: DEM_SOURCE.id, centro: MAP_CENTER },
  });
}
