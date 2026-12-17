import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureSchema } from "@/db/migrate";
import { backfillFeatureTaxonomies, ensureTaxonomyCatalog } from "@/db/taxonomies";
import {
  activities,
  contributions,
  features,
  importBatches,
  layers,
  sources,
} from "@/db/schema";
import {
  LAYERS,
  MIRADORES,
  SOURCES,
  VEREDAS_OFICIALES,
  type LayerDef,
  type SeedFeature,
} from "@/lib/catalog";
import { geometryAnchor, readLayerFile, type GeoFeature } from "@/lib/geo";

let ready: Promise<void> | null = null;

/** Garantiza esquema + datos base una sola vez por proceso. */
export function ensureSeeded(): Promise<void> {
  if (!ready) {
    ready = runSeed().catch((error) => {
      ready = null;
      throw error;
    });
  }
  return ready;
}

function nearestVereda(lon: number, lat: number): string {
  let best = "Por asignar";
  let bestDist = Number.POSITIVE_INFINITY;
  for (const vereda of VEREDAS_OFICIALES) {
    const dist = (vereda.lon - lon) ** 2 + ((vereda.lat - lat) * 1.1) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = vereda.vereda ?? vereda.nombre;
    }
  }
  return best;
}

function seedFeatureRow(def: LayerDef, layerId: number, seed: SeedFeature) {
  return {
    layerId,
    sourceKey: seed.sourceKey,
    nombre: seed.nombre,
    descripcion: seed.descripcion ?? null,
    categoria: seed.categoria ?? null,
    vereda: seed.vereda ?? null,
    geometry: { type: "Point", coordinates: [seed.lon, seed.lat] },
    properties: {
      ...(seed.properties ?? {}),
      estado: seed.estado ?? "publicado",
      precision: seed.precision ?? "exacta",
    },
    estado: seed.estado ?? "publicado",
    precision: seed.precision ?? "exacta",
    lon: seed.lon,
    lat: seed.lat,
    fuente: seed.fuente ?? null,
    fuenteUrl: seed.fuenteUrl ?? null,
    aportadoPor: "Curaduría del piloto",
  };
}

function osmFeatureRow(def: LayerDef, layerId: number, feature: GeoFeature, index: number) {
  const props = (feature.properties ?? {}) as Record<string, unknown>;
  const anchor = geometryAnchor(feature.geometry);
  const nombre = String(props.nombre ?? `Objeto ${index + 1}`);
  const vereda = anchor ? nearestVereda(anchor.lon, anchor.lat) : null;
  return {
    layerId,
    sourceKey: String(props.osm_id ?? `osm-${def.slug}-${index}`),
    nombre,
    descripcion: props.descripcion ? String(props.descripcion) : null,
    categoria: props.categoria ? String(props.categoria) : null,
    vereda,
    geometry: feature.geometry as Record<string, unknown>,
    properties: {
      ...props,
      vereda_referencial: vereda,
      metodo_vereda: "asignación por proximidad al punto de referencia veredal (aproximada)",
    },
    estado: String(props.estado ?? "publicado"),
    precision: feature.geometry?.type === "Point" ? "exacta" : "trazado_comunitario",
    lon: anchor?.lon ?? null,
    lat: anchor?.lat ?? null,
    fuente: props.fuente ? String(props.fuente) : "OpenStreetMap",
    fuenteUrl: props.fuente_url ? String(props.fuente_url) : null,
    aportadoPor: "Comunidad OpenStreetMap (ODbL)",
  };
}

type PendingContribution = {
  layerSlug: string;
  tipo: string;
  nombre: string;
  descripcion: string;
  geometry?: Record<string, unknown> | null;
  autor: string;
  contacto?: string;
  precision: string;
  properties?: Record<string, unknown>;
};

const PILOT_CONTRIBUTIONS: PendingContribution[] = [
  {
    layerSlug: "patrimonio-historico-cultural",
    tipo: "enriquecimiento",
    nombre: "Parroquia San Sebastián de Palmitas",
    descripcion:
      "El templo del casco urbano aparece en OSM como lugar de culto sin nombre (node/13379542702). Se propone nombrarlo 'Parroquia San Sebastián de Palmitas', titular del corregimiento, y agregarle fecha de fundación y foto en Wikimedia Commons.",
    geometry: { type: "Point", coordinates: [-75.691, 6.34185] },
    autor: "Agente curador (piloto)",
    precision: "exacta",
    properties: { osm_id: "node/13379542702", categoria: "amenity=place_of_worship" },
  },
  {
    layerSlug: "alojamiento-posadas",
    tipo: "nuevo",
    nombre: "Posada rural La Frisola (propuesta)",
    descripcion:
      "Propuesta de ejemplo del flujo colaborativo: un habitante reporta su posada. Debe verificarse contra el Registro Nacional de Turismo (RNT) y confirmar dirección, capacidad y contacto antes de publicarse.",
    geometry: { type: "Point", coordinates: [-75.6885, 6.2962] },
    autor: "Habitante vereda La Frisola",
    contacto: "posada.ejemplo@correo.local",
    precision: "aproximada",
    properties: { categoria: "tourism=guest_house", demostracion: true },
  },
  {
    layerSlug: "fincas-vocacion-turistica",
    tipo: "nuevo",
    nombre: "Finca agroturística El Tambo (propuesta)",
    descripcion:
      "Propuesta de ejemplo: finca cafetera con recorridos de agroturismo cerca del caserío El Tambo. Pendiente de visita de verificación y de coordenadas GPS tomadas en campo.",
    geometry: { type: "Point", coordinates: [-75.663, 6.3353] },
    autor: "Prestador de servicios turísticos",
    precision: "aproximada",
    properties: { categoria: "tourism=farmstay", demostracion: true },
  },
  {
    layerSlug: "transporte-movilidad",
    tipo: "nuevo",
    nombre: "Paradero de bus – casco urbano Palmitas",
    descripcion:
      "Punto de parada del transporte público hacia Medellín (Ruta 62). La capa 'Paraderos y transporte' está vacía en OSM: aprobar este aporte la estrena y abre la campaña de mapeo de paraderos veredales.",
    geometry: { type: "Point", coordinates: [-75.6905, 6.3433] },
    autor: "Agente facilitador (piloto)",
    precision: "aproximada",
    properties: { categoria: "highway=bus_stop", demostracion: true },
  },
  {
    layerSlug: "comercio-abastecimiento",
    tipo: "nuevo",
    nombre: "Tienda y abastos del parque principal (propuesta)",
    descripcion:
      "Punto de suministro de bienes básicos para habitantes y visitantes en el sector central. Pendiente de nombre exacto, horario y teléfono.",
    geometry: { type: "Point", coordinates: [-75.6907, 6.3437] },
    autor: "Comerciante local",
    precision: "aproximada",
    properties: { categoria: "shop=convenience", demostracion: true },
  },
  {
    layerSlug: "miradores-paisajisticos",
    tipo: "nuevo",
    nombre: "Sendero interpretativo Palmitas – Cerro del Padre Amaya",
    descripcion:
      "Propuesta de ruta de caminata de ~9 km entre el casco urbano y el Cerro del Padre Amaya usando caminos y senderos ya mapeados en OSM. El trazado es referencial: requiere track GPS y acuerdo con propietarios de predios.",
    geometry: {
      type: "LineString",
      coordinates: [
        [-75.6908, 6.3439],
        [-75.6895, 6.3341],
        [-75.6887, 6.3262],
        [-75.6881, 6.3115],
        [-75.6876, 6.2983],
        [-75.6869, 6.2802],
      ],
    },
    autor: "Caminantes de Palmitas",
    precision: "por_georreferenciar",
    properties: { categoria: "route=hiking", dificultad: "alta", demostracion: true },
  },
  {
    layerSlug: "veredas-oficiales",
    tipo: "gestion",
    nombre: "Solicitar polígonos veredales oficiales al DAP (FO-GINF 60)",
    descripcion:
      "Gestión documental: radicar ante el Departamento Administrativo de Planeación la solicitud de publicación/entrega de los polígonos de las 8 veredas (Decreto 346 de 2000) para reemplazar los puntos de referencia por límites reales e integrar la asignación automática de vereda a cada objeto del mapa.",
    geometry: null,
    autor: "Agente gestor (piloto)",
    precision: "por_georreferenciar",
    properties: {
      url_procedimiento:
        "https://www.medellin.gov.co/es/departamento-administrativo-de-planeacion/instrumentos-informacion-geografica-del-distrito-de-medellin/geomedellin/",
    },
  },
];

async function runSeed(): Promise<void> {
  await ensureSchema();
  await ensureTaxonomyCatalog();
  const existing = await db.select({ n: sql<number>`count(*)::int` }).from(layers);
  if ((existing[0]?.n ?? 0) > 0) {
    await backfillFeatureTaxonomies();
    return;
  }

  const createdLayers = await db
    .insert(layers)
    .values(
      LAYERS.map((def) => ({
        slug: def.slug,
        nombre: def.nombre,
        descripcion: def.descripcion,
        grupo: def.grupo,
        geometrias: def.geometrias,
        color: def.color,
        icono: def.icono,
        orden: def.orden,
        visiblePorDefecto: Boolean(def.visiblePorDefecto),
        editable: def.editable !== false,
        fuente: def.fuente ?? null,
        licencia: def.licencia ?? "CC BY-SA 4.0",
      })),
    )
    .returning();
  const layerBySlug = new Map(createdLayers.map((row) => [row.slug, row]));

  let totalFeatures = 0;
  let totalLayersWithData = 0;

  for (const def of LAYERS) {
    const layer = layerBySlug.get(def.slug);
    if (!layer) continue;
    const rows: (typeof features.$inferInsert)[] = [];

    if (def.osmFile) {
      const fileFeatures = readLayerFile(def.osmFile);
      fileFeatures.forEach((feature, index) => rows.push(osmFeatureRow(def, layer.id, feature, index)));
    }
    if (def.slug === "veredas-oficiales") {
      VEREDAS_OFICIALES.forEach((seed) => rows.push(seedFeatureRow(def, layer.id, seed)));
    }
    if (def.slug === "miradores-paisajisticos") {
      MIRADORES.forEach((seed) => rows.push(seedFeatureRow(def, layer.id, seed)));
    }
    if (!rows.length) continue;

    for (let i = 0; i < rows.length; i += 150) {
      await db.insert(features).values(rows.slice(i, i + 150));
    }
    totalFeatures += rows.length;
    totalLayersWithData += 1;
  }

  for (const source of SOURCES) {
    await db
      .insert(sources)
      .values({
        nombre: source.nombre,
        tipo: source.tipo,
        url: source.url,
        descripcion: source.descripcion,
        aprovechamiento: source.aprovechamiento,
        licencia: source.licencia,
        formato: source.formato,
        prioridad: source.prioridad,
      })
      .onConflictDoNothing();
  }

  const pendingIds: number[] = [];
  for (const contribution of PILOT_CONTRIBUTIONS) {
    const layer = layerBySlug.get(contribution.layerSlug);
    if (!layer) continue;
    const [row] = await db
      .insert(contributions)
      .values({
        layerId: layer.id,
        tipo: contribution.tipo,
        nombre: contribution.nombre,
        descripcion: contribution.descripcion,
        categoria: contribution.properties?.categoria
          ? String(contribution.properties.categoria)
          : null,
        geometry: (contribution.geometry ?? null) as Record<string, unknown> | null,
        properties: contribution.properties ?? {},
        estado: "pendiente",
        autor: contribution.autor,
        contacto: contribution.contacto ?? null,
        precision: contribution.precision,
      })
      .returning({ id: contributions.id });
    if (row) pendingIds.push(row.id);
  }

  await db.insert(importBatches).values({
    layerId: null,
    fuente: "scripts/import-osm.py (Overpass API + polygons.openstreetmap.fr)",
    detalle: `Importación inicial: ${totalFeatures} objetos en ${totalLayersWithData} capas, recortados al polígono del corregimiento (relación OSM 3541284).`,
    totalFeatures,
    creados: totalFeatures,
    actualizados: 0,
    actor: "agente-de-datos",
  });

  await db.insert(activities).values([
    {
      accion: "seed_inicial",
      entidad: "layers",
      detalle: `${createdLayers.length} capas creadas, ${totalFeatures} objetos cargados, ${SOURCES.length} fuentes registradas, ${pendingIds.length} aportes pendientes de moderación.`,
      actor: "agente-de-datos",
    },
  ]);

  await backfillFeatureTaxonomies();
}
