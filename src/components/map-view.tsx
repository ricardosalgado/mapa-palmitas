"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import type {
  GeoJSONSource,
  LayerSpecification,
  Map as MaplibreMap,
  MapMouseEvent,
  StyleSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { BASEMAPS, DEM_SOURCE, MAP_BOUNDS, MAP_CENTER, MAP_ZOOM, ROAD_CLASSES } from "@/lib/catalog";
import type { CapasGeoJSON, GeoFeature } from "@/lib/client";
import { isSelectableMapLayer } from "@/lib/map-selection";

export type FocusTarget = { lon: number; lat: number; zoom?: number; nonce: number } | null;

type Props = {
  basemapId: string;
  data: CapasGeoJSON;
  visible: string[];
  capas: { slug: string; color: string; geometrias: string[] }[];
  highlight?: string | null;
  focus: FocusTarget;
  fitLayer: { slug: string; nonce: number } | null;
  pickMode: boolean;
  pickedPoint: [number, number] | null;
  onPick: (coords: [number, number]) => void;
  onSelect: (feature: GeoFeature | null) => void;
  terrain3d: boolean;
  hillshade: boolean;
};

const GLYPHS = "https://fonts.openmaptiles.org/{fontstack}/{range}.pbf";
const LABEL_FONT = ["Noto Sans Regular"] as const;

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace("#", "");
  const full = value.length === 3 ? value.split("").map((c) => c + c).join("") : value;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roadMatch(field: "color" | "width") {
  const inputs: unknown[] = [];
  for (const cls of ROAD_CLASSES) {
    for (const tipo of cls.tipos) {
      inputs.push(tipo, field === "color" ? cls.color : cls.ancho);
    }
  }
  return ["match", ["get", "via"], ...inputs, field === "color" ? "#cbd5e1" : 1.2] as unknown[];
}

function bboxOf(features: GeoFeature[]): [[number, number], [number, number]] | null {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const walk = (value: unknown): void => {
    if (!Array.isArray(value)) return;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      minX = Math.min(minX, value[0]);
      maxX = Math.max(maxX, value[0]);
      minY = Math.min(minY, value[1]);
      maxY = Math.max(maxY, value[1]);
      return;
    }
    value.forEach(walk);
  };
  for (const feature of features) walk(feature.geometry?.coordinates);
  if (!Number.isFinite(minX)) return null;
  return [
    [minX, minY],
    [maxX, maxY],
  ];
}

function styleLayers(slug: string, color: string, geometryTypes: string[]): LayerSpecification[] {
  const specs: LayerSpecification[] = [];
  const source = `src:${slug}`;
  const hasPolygon = geometryTypes.includes("Polygon");
  const hasLine = geometryTypes.includes("LineString");
  const hasPoint = geometryTypes.includes("Point");
  const isRoad = slug === "red-vial-caminos";

  if (hasPolygon) {
    specs.push({
      id: `${slug}:fill`,
      type: "fill",
      source,
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: {
        "fill-color": hexToRgba(color, 0.16),
        "fill-outline-color": hexToRgba(color, 0.55),
      },
    } as LayerSpecification);
    specs.push({
      id: `${slug}:outline`,
      type: "line",
      source,
      filter: ["==", ["geometry-type"], "Polygon"],
      paint: {
        "line-color": color,
        "line-width": slug === "limite-corregimiento" ? 2.2 : 1.4,
        ...(slug === "limite-corregimiento" ? {} : { "line-dasharray": [2, 1.5] }),
      },
    } as LayerSpecification);
  }

  if (hasLine) {
    specs.push({
      id: `${slug}:line-casing`,
      type: "line",
      source,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": slug === "hidrografia" ? "#0b3d5c" : "#0d141b",
        "line-width": isRoad ? ["interpolate", ["linear"], ["zoom"], 10, 1.2, 16, 5.5] : 0.8,
        "line-opacity": slug === "hidrografia" ? 0.25 : 0.35,
      },
    } as LayerSpecification);
    specs.push({
      id: `${slug}:line`,
      type: "line",
      source,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: { "line-cap": "round", "line-join": "round" },
      paint: {
        "line-color": isRoad ? (roadMatch("color") as unknown as string) : color,
        "line-width": isRoad
          ? (["interpolate", ["linear"], ["zoom"], 10, ["*", roadMatch("width") as unknown[], 0.55], 16, roadMatch("width")] as unknown as number)
          : slug === "hidrografia"
            ? ["interpolate", ["linear"], ["zoom"], 10, 0.7, 16, 2.6]
            : 2,
        "line-opacity": slug === "hidrografia" ? 0.85 : 0.95,
      },
    } as LayerSpecification);
  }

  if (hasPoint) {
    specs.push({
      id: `${slug}:halo`,
      type: "circle",
      source,
      filter: ["==", ["geometry-type"], "Point"],
      paint: {
        "circle-radius": 9,
        "circle-color": hexToRgba(color, 0.22),
        "circle-stroke-width": 0,
      },
    } as LayerSpecification);
    specs.push({
      id: `${slug}:circle`,
      type: "circle",
      source,
      filter: ["==", ["geometry-type"], "Point"],
      paint: {
        "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 3.4, 16, 7],
        "circle-color": color,
        "circle-stroke-color": "#0d141b",
        "circle-stroke-width": 1.6,
      },
    } as LayerSpecification);
  }

  return specs;
}

export default function MapView(props: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MaplibreMap | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const pickMarkerRef = useRef<maplibregl.Marker | null>(null);
  const [mapReady, setMapReady] = useState(false);
  const [cursor, setCursor] = useState<[number, number] | null>(null);
  const [zoom, setZoom] = useState(MAP_ZOOM);

  const basemap = useMemo(
    () => BASEMAPS.find((b) => b.id === props.basemapId) ?? BASEMAPS[0],
    [props.basemapId],
  );

  const layerMeta = useMemo(() => {
    const map = new Map<string, { color: string; geometrias: string[] }>();
    // 1) definición autorizada en base de datos (color + geometrías de la capa)
    for (const capa of props.capas) {
      map.set(capa.slug, { color: capa.color, geometrias: capa.geometrias ?? ["Point"] });
    }
    // 2) unión con los tipos de geometría realmente presentes en los datos
    for (const [slug, fc] of Object.entries(props.data)) {
      const detected = new Set<string>(fc.features.flatMap((f) => (f.geometry ? [f.geometry.type] : [])));
      const current = map.get(slug);
      if (!current) {
        map.set(slug, {
          color: String(fc.features[0]?.properties?.layer_color ?? "#56cfe1"),
          geometrias: [...detected],
        });
      } else {
        const merged = new Set<string>([...current.geometrias, ...detected]);
        map.set(slug, { color: current.color, geometrias: [...merged] });
      }
    }
    return map;
  }, [props.capas, props.data]);

  const visibleRef = useRef(props.visible);
  useEffect(() => {
    visibleRef.current = props.visible;
  }, [props.visible]);

  const handlersRef = useRef({
    pickMode: props.pickMode,
    onPick: props.onPick,
    onSelect: props.onSelect,
  });
  useEffect(() => {
    handlersRef.current = { pickMode: props.pickMode, onPick: props.onPick, onSelect: props.onSelect };
  });

  /* ------------------------------------------------------------- crear mapa */
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const style: StyleSpecification = {
      version: 8,
      glyphs: GLYPHS,
      sources: {
        basemap: {
          type: "raster",
          tiles: basemap.tiles,
          tileSize: 256,
          attribution: basemap.attribution,
          maxzoom: basemap.maxzoom ?? 19,
        },
        [DEM_SOURCE.id]: {
          type: "raster-dem",
          tiles: DEM_SOURCE.tiles,
          tileSize: 256,
          maxzoom: DEM_SOURCE.maxzoom,
          encoding: DEM_SOURCE.encoding,
        },
      },
      layers: [
        { id: "basemap", type: "raster", source: "basemap", paint: { "raster-opacity": 1 } },
        {
          id: "hillshade",
          type: "hillshade",
          source: DEM_SOURCE.id,
          layout: { visibility: "none" },
          paint: {
            "hillshade-exaggeration": 0.42,
            "hillshade-shadow-color": "#0d141b",
            "hillshade-highlight-color": "#ffffff",
            "hillshade-illumination-direction": 315,
          },
        },
      ],
    };

    // MapLibre GL JS v6 no longer resolves its worker reliably from a bundled
    // import.meta.url in Next.js. Let Next emit the worker as a same-origin asset.
    maplibregl.setWorkerUrl(
      new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString(),
    );

    const map = new maplibregl.Map({
      container: containerRef.current,
      style,
      center: MAP_CENTER,
      zoom: MAP_ZOOM,
      maxBounds: [
        [MAP_BOUNDS[0][0] - 0.12, MAP_BOUNDS[0][1] - 0.12],
        [MAP_BOUNDS[1][0] + 0.12, MAP_BOUNDS[1][1] + 0.12],
      ],
      attributionControl: { compact: true },
    });
    const resizeObserver = new ResizeObserver(() => map.resize());
    if (containerRef.current) resizeObserver.observe(containerRef.current);
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "bottom-right");
    map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
    map.on("load", () => setMapReady(true));
    map.on("move", () => {
      setZoom(map.getZoom());
      const c = map.getCenter();
      setCursor([c.lng, c.lat]);
    });
    map.on("click", (event: MapMouseEvent) => {
      const { pickMode, onPick, onSelect } = handlersRef.current;
      const clickable = map
        .getStyle()
        .layers.filter(isSelectableMapLayer)
        .map((l: LayerSpecification) => l.id);
      const hits = clickable.length ? map.queryRenderedFeatures(event.point, { layers: clickable }) : [];
      if (hits.length && !pickMode) {
        const hit = hits[0];
        const slug = hit.layer.id.split(":")[0];
        const raw = (hit.properties ?? {}) as Record<string, unknown>;
        const parsed = typeof raw.__feature === "string" ? (JSON.parse(raw.__feature) as GeoFeature) : null;
        onSelect(
          parsed ?? ({
            type: "Feature",
            id: Number(raw.feature_id ?? 0),
            properties: { ...raw, layer_slug: slug },
            geometry: (hit.geometry as GeoFeature["geometry"]) ?? null,
          } as GeoFeature),
        );
        return;
      }
      if (pickMode) onPick([event.lngLat.lng, event.lngLat.lat]);
      else onSelect(null);
    });
    map.on("mousemove", (event: MapMouseEvent) => {
      const clickable = map
        .getStyle()
        .layers.filter(isSelectableMapLayer)
        .map((l: LayerSpecification) => l.id);
      const hits = clickable.length ? map.queryRenderedFeatures(event.point, { layers: clickable }) : [];
      map.getCanvas().style.cursor = hits.length
        ? "pointer"
        : handlersRef.current.pickMode
          ? "crosshair"
          : "";
    });
    mapRef.current = map;
    return () => {
      resizeObserver.disconnect();
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------------------------------------------------- mapa base */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    const source = map.getSource("basemap") as maplibregl.RasterTileSource | undefined;
    source?.setTiles(basemap.tiles);
    map.setPaintProperty("basemap", "raster-opacity", basemap.id === "satelite" ? 1 : 0.98);
  }, [basemap, mapReady]);

  /* ---------------------------------------------------- relieve y sombra */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    map.setLayoutProperty("hillshade", "visibility", props.hillshade ? "visible" : "none");
  }, [props.hillshade, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (props.terrain3d) {
      map.setTerrain({ source: DEM_SOURCE.id, exaggeration: 1.5 });
    } else {
      map.setTerrain(null);
    }
  }, [props.terrain3d, mapReady]);

  /* ------------------------------------------------------------ fuentes */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    for (const [slug, fc] of Object.entries(props.data)) {
      const sourceId = `src:${slug}`;
      const payload: GeoJSON.FeatureCollection = {
        type: "FeatureCollection",
        features: fc.features.map((feature) => ({
          type: "Feature",
          id: feature.id,
          properties: { ...feature.properties, __feature: JSON.stringify(feature) },
          geometry: feature.geometry as GeoJSON.Feature["geometry"],
        })),
      };
      const existing = map.getSource(sourceId) as GeoJSONSource | undefined;
      if (existing) {
        existing.setData(payload);
      } else {
        map.addSource(sourceId, { type: "geojson", data: payload });
      }

      // Ensure every style layer exists even if an earlier addLayer failed midway.
      // Source data can update on every filter change; reusing that pass makes layer
      // creation idempotent and keeps newly activated themes recoverable.
      const meta = layerMeta.get(slug);
      const geometrias = meta?.geometrias?.length ? meta.geometrias : ["Point"];
      const color = meta?.color ?? "#56cfe1";
      const targetVisibility = visibleRef.current.includes(slug) ? "visible" : "none";
      const specs = styleLayers(slug, color, geometrias);
      for (const spec of specs) {
        if (map.getLayer(spec.id)) continue;
        map.addLayer(spec, map.getLayer("labels-top") ? "labels-top" : undefined);
        map.setLayoutProperty(spec.id, "visibility", targetVisibility);
      }

      if (geometrias.includes("Point") && ["veredas-oficiales", "veredas-centros-poblados", "miradores-paisajisticos"].includes(slug)) {
        const labelSpec = {
          id: `${slug}:label`,
          type: "symbol",
          source: sourceId,
          filter: ["==", ["geometry-type"], "Point"],
          layout: {
            "text-field": ["get", "nombre"],
            "text-font": LABEL_FONT as unknown as string[],
            "text-size": slug === "veredas-oficiales" ? 12.5 : 11,
            "text-offset": [0, 1.35],
            "text-anchor": "top",
            "text-allow-overlap": false,
            "text-ignore-placement": false,
          },
          paint: {
            "text-color": slug === "veredas-oficiales" ? "#ffe3a3" : "#e7eef3",
            "text-halo-color": "rgba(8,13,18,0.9)",
            "text-halo-width": 1.4,
          },
        } as unknown as LayerSpecification;
        if (!map.getLayer(labelSpec.id)) {
          if (!map.getLayer("labels-top")) {
            map.addLayer({
              id: "labels-top",
              type: "background",
              paint: { "background-opacity": 0 },
              layout: { visibility: "none" },
            } as LayerSpecification);
          }
          map.addLayer(labelSpec, "labels-top");
          map.setLayoutProperty(labelSpec.id, "visibility", targetVisibility);
        }
      }
    }
  }, [props.data, mapReady, layerMeta]);

  /* ------------------------------------------------------- visibilidad */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    for (const layer of map.getStyle().layers ?? []) {
      const separator = layer.id.indexOf(":");
      if (separator <= 0) continue;
      const slug = layer.id.slice(0, separator);
      if (!Object.hasOwn(props.data, slug)) continue;
      const target = props.visible.includes(slug) ? "visible" : "none";
      const current = map.getLayoutProperty(layer.id, "visibility") as string | undefined;
      if (current !== target) map.setLayoutProperty(layer.id, "visibility", target);
    }
  }, [props.visible, props.data, mapReady]);

  /* ---------------------------------------------------- resaltado selección */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (props.highlight) {
      const existing = map.getLayer("highlight-line");
      if (!existing) {
        map.addSource("highlight-src", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
        map.addLayer({
          id: "highlight-line",
          type: "line",
          source: "highlight-src",
          paint: { "line-color": "#ffd166", "line-width": 4, "line-opacity": 0.9 },
        } as LayerSpecification);
      }
      const feature = Object.values(props.data)
        .flatMap((fc) => fc.features)
        .find((f) => String(f.properties?.feature_id) === props.highlight);
      if (feature?.geometry?.type === "LineString") {
        (map.getSource("highlight-src") as GeoJSONSource)?.setData({
          type: "FeatureCollection",
          features: [feature as unknown as GeoJSON.Feature],
        });
      }
    } else {
      (map.getSource("highlight-src") as GeoJSONSource | undefined)?.setData({
        type: "FeatureCollection",
        features: [],
      });
    }
  }, [props.highlight, props.data, mapReady]);

  /* ------------------------------------------------------------- enfoque */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !props.focus || !mapReady) return;
    map.flyTo({ center: [props.focus.lon, props.focus.lat], zoom: props.focus.zoom ?? 15.4, speed: 1.2 });
  }, [props.focus, mapReady]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !props.fitLayer || !mapReady) return;
    const features = props.data[props.fitLayer.slug]?.features ?? [];
    const box = bboxOf(features);
    if (box) map.fitBounds(box as maplibregl.LngLatBoundsLike, { padding: 60, duration: 1100, maxZoom: 15.5 });
  }, [props.fitLayer, props.data, mapReady]);

  /* ------------------------------------------------------- marcador selección */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (markerRef.current) {
      markerRef.current.remove();
      markerRef.current = null;
    }
    const feature = Object.values(props.data)
      .flatMap((fc) => fc.features)
      .find((f) => String(f.properties?.feature_id) === props.highlight);
    const anchor = feature?.geometry ? firstCoord(feature.geometry.coordinates) : null;
    if (anchor) {
      const el = document.createElement("div");
      el.className = "mv-marker";
      markerRef.current = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat(anchor)
        .addTo(map);
    }
  }, [props.highlight, props.data, mapReady]);

  /* ------------------------------------------------------- marcador de captura */
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady) return;
    if (pickMarkerRef.current) {
      pickMarkerRef.current.remove();
      pickMarkerRef.current = null;
    }
    if (props.pickedPoint) {
      const el = document.createElement("div");
      el.className = "mv-pick";
      pickMarkerRef.current = new maplibregl.Marker({ element: el }).setLngLat(props.pickedPoint).addTo(map);
    }
  }, [props.pickedPoint, mapReady]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-night-950">
      <div ref={containerRef} className="h-full w-full" />
      <div className="mv-map-coordinates pointer-events-none absolute left-3 top-3 flex flex-col gap-1 rounded-lg border border-night-700/80 bg-night-950/85 px-3 py-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-mist-400 backdrop-blur">
        <span>
          {cursor ? `${cursor[1].toFixed(5)}° N · ${Math.abs(cursor[0]).toFixed(5)}° O` : "—"}
        </span>
        <span>zoom {zoom.toFixed(2)} · MAGNA-SIRGAS / WGS84</span>
      </div>
      {props.pickMode && (
        <div className="pointer-events-none absolute left-1/2 top-6 -translate-x-1/2 rounded-full border border-coral/60 bg-night-950/90 px-4 py-2 text-xs font-semibold text-coral shadow-lg">
          Modo captura: haga clic en el mapa para fijar la posición
        </div>
      )}
      {!mapReady && (
        <div className="absolute inset-0 grid place-items-center bg-night-950/80 text-mist-400">
          <div className="flex items-center gap-3 text-sm">
            <span className="mv-spinner" /> Cargando cartografía base…
          </div>
        </div>
      )}
    </div>
  );
}

function firstCoord(coordinates: unknown): [number, number] | null {
  if (!Array.isArray(coordinates)) return null;
  if (typeof coordinates[0] === "number" && typeof coordinates[1] === "number") {
    return [coordinates[0], coordinates[1]];
  }
  for (const item of coordinates) {
    const found = firstCoord(item);
    if (found) return found;
  }
  return null;
}
