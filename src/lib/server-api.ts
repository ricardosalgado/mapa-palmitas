import { NextResponse } from "next/server";
import { publicFeatureProperties } from "@/lib/public-feature-properties";
import type { FeatureRow, LayerRow } from "@/db/schema";
import type { TaxonomyValues } from "@/lib/taxonomy";

/** Convierte un valor arbitrario de propiedades GeoJSON a texto o null. */
export function strOrNull(value: unknown): string | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "string") return value.trim() ? value.trim() : null;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  return null;
}

export function ok<T>(data: T, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

export function fail(message: string, status = 400): NextResponse {
  return NextResponse.json({ error: message }, { status });
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new Error("Cuerpo JSON inválido");
  }
}

export type Geometry = { type: string; coordinates: unknown };

const VALID_TYPES = new Set(["Point", "MultiPoint", "LineString", "MultiLineString", "Polygon", "MultiPolygon"]);

export function parseGeometry(input: unknown): Geometry | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Geometry;
  if (typeof candidate.type !== "string" || !VALID_TYPES.has(candidate.type)) return null;
  if (candidate.coordinates === undefined) return null;
  return candidate;
}

/** ¿Está el objeto dentro de la ventana del corregimiento? (validación geométrica mínima) */
export function insideCorregimientoWindow(geometry: Geometry | null): boolean {
  const box = { minLon: -75.76, maxLon: -75.61, minLat: 6.22, maxLat: 6.41 };
  const flat: number[][] = [];
  const walk = (value: unknown): void => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      flat.push([value[0], value[1]]);
      return;
    }
    for (const item of value) walk(item);
  };
  walk(geometry?.coordinates);
  if (!flat.length) return false;
  return flat.some(
    ([lon, lat]) => lon >= box.minLon && lon <= box.maxLon && lat >= box.minLat && lat <= box.maxLat,
  );
}

export function anchorOf(geometry: Geometry | null): { lon: number; lat: number } | null {
  if (!geometry) return null;
  const flat: number[][] = [];
  const walk = (value: unknown): void => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      flat.push([value[0], value[1]]);
      return;
    }
    for (const item of value) walk(item);
  };
  walk(geometry.coordinates);
  if (!flat.length) return null;
  if (geometry.type === "Point") return { lon: flat[0][0], lat: flat[0][1] };
  if (geometry.type === "LineString") {
    const mid = flat[Math.floor(flat.length / 2)];
    return { lon: mid[0], lat: mid[1] };
  }
  return {
    lon: flat.reduce((a, p) => a + p[0], 0) / flat.length,
    lat: flat.reduce((a, p) => a + p[1], 0) / flat.length,
  };
}

export type GeoJSONFeature = {
  type: "Feature";
  id: number;
  properties: Record<string, unknown>;
  geometry: Geometry | null;
};

export function rowToGeoJSON(
  row: FeatureRow,
  layer?: LayerRow | null,
  taxonomies?: TaxonomyValues,
): GeoJSONFeature {
  return {
    type: "Feature",
    id: row.id,
    properties: {
      ...publicFeatureProperties(row.properties),
      ...(taxonomies ?? {}),
      feature_id: row.id,
      layer_slug: layer?.slug ?? null,
      layer_nombre: layer?.nombre ?? null,
      layer_color: layer?.color ?? "#56cfe1",
      grupo: layer?.grupo ?? null,
      nombre: row.nombre,
      descripcion: row.descripcion,
      categoria: row.categoria,
      vereda: row.vereda,
      estado: row.estado,
      precision: row.precision,
      fuente: row.fuente,
      fuente_url: row.fuenteUrl,
      actualizado: row.updatedAt,
    },
    geometry: (row.geometry as Geometry) ?? null,
  };
}

export const NAME_KEYS = [
  "nombre",
  "name",
  "NOMBRE",
  "Name",
  "NAME",
  "titulo",
  "title",
  "razon_social",
  "establecimiento",
];

export function pickName(properties: Record<string, unknown>, index: number): string {
  for (const key of NAME_KEYS) {
    const value = properties[key];
    if (typeof value === "string" && value.trim().length) return value.trim();
  }
  return `Objeto importado ${index + 1}`;
}

export function sourceKeyFor(
  properties: Record<string, unknown>,
  geometry: Geometry | null,
  nombre: string,
): string {
  const candidate =
    properties.osm_id ?? properties.id ?? properties.ID ?? properties.codigo ?? properties.CODIGO;
  if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  if (typeof candidate === "number") return String(candidate);
  const anchor = anchorOf(geometry);
  return `import-${nombre.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${anchor ? `${anchor.lon.toFixed(4)},${anchor.lat.toFixed(4)}` : Date.now()}`;
}
