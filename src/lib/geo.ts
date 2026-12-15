import fs from "node:fs";
import path from "node:path";

export type GeoJSONGeometry = {
  type: string;
  coordinates: number[] | number[][] | number[][][] | number[][][][];
};

export type GeoFeature = {
  type: "Feature";
  id?: string;
  properties: Record<string, unknown>;
  geometry: GeoJSONGeometry | null;
};

export function dataDir(): string {
  return path.join(process.cwd(), "data", "osm");
}

/** Lee un archivo GeoJSON generado por scripts/import-osm.py. */
export function readLayerFile(slug: string): GeoFeature[] {
  const file = path.join(dataDir(), `${slug}.geojson`);
  if (!fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as { features?: GeoFeature[] };
    return (parsed.features ?? []).filter((f) => f && f.geometry);
  } catch {
    return [];
  }
}

/** Punto representativo (para búsquedas, zoom y almacenamiento lon/lat). */
export function geometryAnchor(geometry: GeoJSONGeometry | null | undefined): {
  lon: number;
  lat: number;
} | null {
  if (!geometry) return null;
  const coords = geometry.coordinates as unknown;
  const flat: number[][] = [];
  const walk = (value: unknown): void => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      flat.push([value[0], value[1]]);
      return;
    }
    for (const item of value) walk(item);
  };
  walk(coords);
  if (!flat.length) return null;
  if (geometry.type === "Point") return { lon: flat[0][0], lat: flat[0][1] };
  if (geometry.type === "LineString") {
    const mid = flat[Math.floor(flat.length / 2)];
    return { lon: mid[0], lat: mid[1] };
  }
  const lon = flat.reduce((a, p) => a + p[0], 0) / flat.length;
  const lat = flat.reduce((a, p) => a + p[1], 0) / flat.length;
  return { lon, lat };
}

export function featureBBox(features: { geometry?: GeoJSONGeometry | null }[]):
  | [[number, number], [number, number]]
  | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const feature of features) {
    if (!feature.geometry) continue;
    const anchor = geometryAnchor(feature.geometry);
    if (!anchor) continue;
    minX = Math.min(minX, anchor.lon);
    maxX = Math.max(maxX, anchor.lon);
    minY = Math.min(minY, anchor.lat);
    maxY = Math.max(maxY, anchor.lat);
  }
  if (!Number.isFinite(minX)) return null;
  return [
    [minX, minY],
    [maxX, maxY],
  ];
}

/** Ray casting: ¿el punto cae dentro del polígono del corregimiento? */
export function pointInRing(lon: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi || 1e-12) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
}

export function corregimientoRing(): number[][] | null {
  const features = readLayerFile("limite-corregimiento");
  const geometry = features[0]?.geometry;
  if (!geometry) return null;
  const coords = geometry.coordinates as number[][][][];
  return geometry.type === "MultiPolygon" ? coords[0][0] : (coords as unknown as number[][][])[0];
}
