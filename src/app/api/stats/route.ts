import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSeeded } from "@/db/seed";
import { activities, contributions, features, importBatches, layers, sources } from "@/db/schema";
import { GROUPS, VEREDAS_OFICIALES } from "@/lib/catalog";
import { ok } from "@/lib/server-api";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();

  const porCapa = await db
    .select({
      slug: layers.slug,
      nombre: layers.nombre,
      grupo: layers.grupo,
      total: sql<number>`count(${features.id})::int`,
    })
    .from(layers)
    .leftJoin(features, eq(features.layerId, layers.id))
    .groupBy(layers.id, layers.slug, layers.nombre, layers.grupo)
    .orderBy(layers.orden);

  const totales = await db
    .select({
      objetos: sql<number>`count(*)::int`,
      verificados: sql<number>`count(*) filter (where estado = 'verificado_osm')::int`,
      porVerificar: sql<number>`count(*) filter (where estado = 'por_verificar')::int`,
      publicados: sql<number>`count(*) filter (where estado = 'publicado')::int`,
    })
    .from(features);

  const porEstado = await db
    .select({ estado: features.estado, total: sql<number>`count(*)::int` })
    .from(features)
    .groupBy(features.estado);

  const porVereda = await db
    .select({ vereda: sql<string>`coalesce(vereda, properties->>'vereda_referencial', 'Por asignar')`, total: sql<number>`count(*)::int` })
    .from(features)
    .groupBy(sql`coalesce(vereda, properties->>'vereda_referencial', 'Por asignar')`)
    .orderBy(desc(sql`count(*)`));

  const aportes = await db
    .select({ estado: contributions.estado, total: sql<number>`count(*)::int` })
    .from(contributions)
    .groupBy(contributions.estado);

  const actividad = await db
    .select()
    .from(activities)
    .orderBy(desc(activities.createdAt))
    .limit(12);

  const importaciones = await db
    .select()
    .from(importBatches)
    .orderBy(desc(importBatches.createdAt))
    .limit(5);

  const totalCapas = await db.select({ n: sql<number>`count(*)::int` }).from(layers);
  const totalFuentes = await db.select({ n: sql<number>`count(*)::int` }).from(sources);

  const porGrupo = GROUPS.map((grupo) => ({
    ...grupo,
    capas: porCapa.filter((c) => c.grupo === grupo.id).length,
    objetos: porCapa.filter((c) => c.grupo === grupo.id).reduce((a, c) => a + c.total, 0),
  }));

  return ok({
    resumen: {
      capas: totalCapas[0]?.n ?? 0,
      objetos: totales[0]?.objetos ?? 0,
      verificados: totales[0]?.verificados ?? 0,
      porVerificar: totales[0]?.porVerificar ?? 0,
      publicados: totales[0]?.publicados ?? 0,
      fuentes: totalFuentes[0]?.n ?? 0,
      veredasOficiales: VEREDAS_OFICIALES.length,
    },
    porCapa,
    porGrupo,
    porEstado,
    porVereda,
    aportes,
    actividad,
    importaciones,
    actualizado: new Date().toISOString(),
  });
}
