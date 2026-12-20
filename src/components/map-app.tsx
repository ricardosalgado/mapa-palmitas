"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import InformationTabs, { isInformationTab, type InformationTab } from "@/components/information-tabs";
import { EMPTY_COMMUNITY_DRAFT, parseCommunityCoordinates, formatCommunityCoordinates, type CommunityDraft } from "@/lib/community-form";
import CommunityPanel from "@/components/community-panel";
import SheetControls from "@/components/sheet-controls";
import { SHEET_HEIGHTS, type SheetSize } from "@/lib/mobile-sheet";
import type { CSSProperties } from "react";
import { EDITING_ENABLED } from "@/lib/access-policy";
import { BASEMAPS, DEFAULT_BASEMAP_ID, ESTADO_LABELS, GROUPS, MAP_BOUNDS, ROAD_CLASSES, VEREDAS_OFICIALES } from "@/lib/catalog";
import { TAXONOMY_GROUPS, type TaxonomyProperty, type TaxonomyValues } from "@/lib/taxonomy";
import { api, type Aporte, type Capa, type CapasGeoJSON, type GeoFeature, type Grupo, type Stats } from "@/lib/client";
import type { FocusTarget } from "@/components/map-view";
import {
  AportarPanel,
  DatosPanel,
  DetallePanel,
  ImportarPanel,
  InvestigacionPanel,
  ModeracionPanel,
  NuevaCapaPanel,
} from "@/components/panels";

const MapView = dynamic(() => import("@/components/map-view"), {
  ssr: false,
  loading: () => <div className="grid h-full place-items-center bg-night-950 text-mist-400">Preparando visor…</div>,
});

export type PanelId = "comunidad" | "detalle" | "aportar" | "importar" | "moderacion" | "investigacion" | "datos" | "nueva-capa" | null;

const PANEL_TITLES: Record<string, string> = {
  comunidad: "Participar en Mapa vivo",
  detalle: "Ficha del objeto",
  aportar: "Aportar al mapa",
  importar: "Importar GeoJSON / crear capa",
  moderacion: "Cola de moderación",
  investigacion: "Investigación y método",
  datos: "Estado del inventario",
  "nueva-capa": "Nueva capa temática",
};

export default function MapApp() {
  const [capas, setCapas] = useState<Capa[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>(GROUPS);
  const [data, setData] = useState<CapasGeoJSON>({});
  const [visible, setVisible] = useState<string[]>([]);
  const [basemapId, setBasemapId] = useState<string>(DEFAULT_BASEMAP_ID);
  const [hillshade, setHillshade] = useState(false);
  const [terrain3d, setTerrain3d] = useState(false);
  const [panel, setPanelState] = useState<PanelId>(null);
  const [informationTab, setInformationTab] = useState<InformationTab>("comunidad");
  const informationButton = useRef<HTMLButtonElement>(null);
  const informationOpen = isInformationTab(panel);
  const panelTitle = informationOpen ? "Información" : panel ? PANEL_TITLES[panel] : "";
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sheetSize, setSheetSize] = useState<SheetSize>("partial");
  const [communityDraft, setCommunityDraft] = useState<CommunityDraft>({ ...EMPTY_COMMUNITY_DRAFT });
  const [communityPicking, setCommunityPicking] = useState(false);
  const communityPoint = parseCommunityCoordinates(communityDraft.coordinates);
  const setPanel = (value: PanelId) => {
    setCommunityPicking(false);
    setPanelState(value);
    if (value) {
      setFiltersOpen(false);
      setSheetSize("partial");
    }
  };
  const [selected, setSelected] = useState<GeoFeature | null>(null);
  const [focus, setFocus] = useState<FocusTarget>(null);
  const [fitLayer, setFitLayer] = useState<{ slug: string; nonce: number } | null>(null);
  const [aportes, setAportes] = useState<Aporte[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [vereda, setVereda] = useState("todas");
  const [taxonomyFilters, setTaxonomyFilters] = useState<TaxonomyValues>({
    vocaciones: [],
    productos: [],
    modalidades: [],
    funciones_red: [],
  });
  const taxonomyFiltersRef = useRef(taxonomyFilters);
  const [busqueda, setBusqueda] = useState("");
  const [resultados, setResultados] = useState<(GeoFeature & { anchor: { lon: number; lat: number } })[]>([]);
  const [pickMode, setPickMode] = useState(false);
  const [picked, setPicked] = useState<[number, number] | null>(null);
  const closePanel = () => {
    setPanelState(null);
    setCommunityPicking(false);
    setPickMode(false);
    if (informationOpen) informationButton.current?.focus({ preventScroll: true });
  };
  const [toast, setToast] = useState<{ tipo: "ok" | "error" | "info"; texto: string } | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const firstLoad = useRef(true);
  const actionNonce = useRef(0);
  const nextNonce = () => ++actionNonce.current;

  const notify = useCallback((tipo: "ok" | "error" | "info", texto: string) => {
    setToast({ tipo, texto });
    window.setTimeout(() => setToast(null), 6500);
  }, []);

  const refreshStats = useCallback(async () => {
    try {
      setStats(await api.stats());
    } catch {
      /* silencioso */
    }
  }, []);

  const refreshAportes = useCallback(async () => {
    if (!EDITING_ENABLED) return;
    try {
      const res = await api.aportes("pendiente");
      setAportes(res.aportes);
    } catch {
      /* silencioso */
    }
  }, []);

  const loadFeatures = useCallback(
    async (veredaFiltro: string) => {
      const res = await api.features({
        vereda: veredaFiltro === "todas" ? undefined : veredaFiltro,
        ...taxonomyFiltersRef.current,
      });
      setData(res.capas ?? {});
    },
    [],
  );

  useEffect(() => {
    taxonomyFiltersRef.current = taxonomyFilters;
  }, [taxonomyFilters]);

  const loadAll = useCallback(
    async (veredaFiltro = "todas") => {
      setCargando(true);
      setError(null);
      try {
        const [capasRes, statsRes] = await Promise.all([api.capas(), api.stats()]);
        setCapas(capasRes.capas);
        setGrupos(capasRes.grupos);
        setStats(statsRes);
        await loadFeatures(veredaFiltro);
        if (firstLoad.current) {
          setVisible(capasRes.capas.filter((c) => c.visiblePorDefecto).map((c) => c.slug));
          firstLoad.current = false;
        }
        await refreshAportes();
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo cargar el mapa");
      } finally {
        setCargando(false);
      }
    },
    [loadFeatures, refreshAportes],
  );

  useEffect(() => {
    // Carga inicial asíncrona: actualiza el estado al resolver las peticiones de API.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (firstLoad.current) return;
    void loadFeatures(vereda).catch(() => notify("error", "No se pudo filtrar por vereda"));
  }, [vereda, taxonomyFilters, loadFeatures, notify]);

  /* ------------------------------------------------------------- búsqueda */
  useEffect(() => {
    const term = busqueda.trim();
    if (term.length < 2) return;
    const timer = window.setTimeout(() => {
      api
        .buscar(term)
        .then((res) => setResultados(res.resultados ?? []))
        .catch(() => setResultados([]));
    }, 320);
    return () => window.clearTimeout(timer);
  }, [busqueda]);

  const toggleCapa = (slug: string) =>
    setVisible((prev) => (prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]));

  const toggleTaxonomyFilter = (property: TaxonomyProperty, code: string) => {
    setTaxonomyFilters((current) => ({
      ...current,
      [property]: current[property].includes(code)
        ? current[property].filter((value) => value !== code)
        : [...current[property], code],
    }));
  };
  const activeTaxonomyCount = Object.values(taxonomyFilters).reduce((total, values) => total + values.length, 0);

  const openFeature = (feature: GeoFeature | null) => {
    setSelected(feature);
    if (feature) {
      setPanel("detalle");
      const anchor = feature.geometry ? firstCoord(feature.geometry.coordinates) : null;
      if (anchor) setFocus({ lon: anchor[0], lat: anchor[1], zoom: 15.8, nonce: nextNonce() });
    } else if (panel === "detalle") {
      setPanel(null);
    }
  };

  const pendientes = aportes.length;

  const capasPorGrupo = useMemo(() => {
    const map: Record<string, Capa[]> = {};
    for (const grupo of grupos) map[grupo.id] = [];
    for (const capa of capas) (map[capa.grupo] ??= []).push(capa);
    for (const key of Object.keys(map)) map[key].sort((a, b) => a.orden - b.orden);
    return map;
  }, [capas, grupos]);

  const totalObjetos = useMemo(
    () => Object.values(data).reduce((a, fc) => a + fc.features.length, 0),
    [data],
  );

  return (
    <div className="mv-app flex min-h-0 flex-col bg-night-950 font-sans text-mist-200">
      {/* ---------------------------------------------------------- encabezado */}
      <header className="mv-app-header z-30 flex shrink-0 flex-wrap items-center gap-3 border-b border-night-700 bg-night-900/95 px-4 py-2.5 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="mv-brand grid h-10 w-10 place-items-center rounded-md border border-amber-signal/40 bg-gradient-to-br from-night-800 to-night-950">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="#f0a202" strokeWidth="1.6">
              <path d="M3 7.5 9 5l6 2.5L21 5v11.5L15 19l-6-2.5L3 19z" strokeLinejoin="round" />
              <path d="M9 5v11.5M15 7.5V19" />
            </svg>
          </div>
          <div className="leading-tight">
            <h1 className="font-display text-[15px] font-bold tracking-[0.16em] text-mist-100 uppercase">
              Palmitas · Mapa vivo
            </h1>
            <p className="text-[11px] text-mist-400">
              Corregimiento 50 San Sebastián de Palmitas · Distrito de Medellín
            </p>
          </div>
        </div>

        <div className="mv-search relative min-w-[200px] flex-1">
          <input
            value={busqueda}
            onChange={(e) => {
              setBusqueda(e.target.value);
              setResultados([]);
            }}
            aria-label="Buscar en el mapa"
            placeholder="Buscar quebrada, vereda, camino, posada, escuela…"
            className="w-full rounded-md border border-night-600 bg-night-950/80 px-3 py-2 text-[13px] text-mist-100 placeholder:text-mist-500 outline-none focus:border-teal-signal/70"
          />
          {resultados.length > 0 && (
            <ul className="mv-pop absolute left-0 right-0 top-[42px] max-h-80 overflow-auto rounded-md border border-night-600 bg-night-900/98 shadow-2xl">
              {resultados.slice(0, 24).map((item) => (
                <li key={`${item.properties.layer_slug}-${item.id}`}>
                  <button
                    className="flex w-full items-baseline justify-between gap-3 border-b border-night-800 px-3 py-2 text-left hover:bg-night-800"
                    onClick={() => {
                      openFeature(item);
                      setBusqueda("");
                      setResultados([]);
                    }}
                  >
                    <span className="text-[13px] text-mist-100">{item.properties.nombre}</span>
                    <span className="text-[10.5px] uppercase tracking-wider text-mist-500">
                      {item.properties.layer_nombre}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mv-header-tools flex items-center gap-1.5">
          <button className="mv-mobile-layers" aria-controls="map-filters" aria-expanded={filtersOpen} onClick={() => {
            setFiltersOpen(!filtersOpen);
            setPanelState(null);
            setCommunityPicking(false);
            setSheetSize("partial");
          }}>Capas y filtros</button>
          <select
            value={basemapId}
            onChange={(e) => setBasemapId(e.target.value)}
            className="rounded-md border border-night-600 bg-night-950 px-2 py-2 text-[12px] text-mist-200 outline-none focus:border-teal-signal/70"
            aria-label="Mapa base"
          >
            {BASEMAPS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nombre}
              </option>
            ))}
          </select>
          <HeaderButton active={hillshade} onClick={() => setHillshade((v) => !v)} title="Sombreado de relieve (DEM abierto)">
            Relieve
          </HeaderButton>
          <HeaderButton active={terrain3d} onClick={() => setTerrain3d((v) => !v)} title="Terreno 3D con exageración">
            3D
          </HeaderButton>
          <span className="mx-1 h-6 w-px bg-night-700" />
          {EDITING_ENABLED && <>
          <HeaderButton
            active={panel === "aportar" && !selected}
            onClick={() => {
              setSelected(null);
              setPicked(null);
              setPanel("aportar");
              setPickMode(true);
            }}
            accent="coral"
          >
            + Aportar
          </HeaderButton>
          <HeaderButton active={panel === "importar"} onClick={() => setPanel("importar")}>
            Importar
          </HeaderButton>
          <HeaderButton active={panel === "moderacion"} onClick={() => setPanel("moderacion")} badge={pendientes}>
            Moderación
          </HeaderButton>
          </>}
          <button ref={informationButton} type="button" className="mv-information-trigger rounded-md border border-night-600 px-2.5 py-2 text-xs text-mist-200 hover:border-teal-signal"
            aria-expanded={informationOpen} aria-controls={informationOpen ? "information-panel" : undefined}
            onClick={() => informationOpen ? closePanel() : setPanel(informationTab)}>
            Información
          </button>
          <span className="mv-readonly text-xs text-mist-400">Consulta pública · edición cerrada</span>
        </div>
      </header>

      {/* ------------------------------------------------------------- cuerpo */}
      <div className="mv-map-body flex min-h-0 flex-1" data-sheet={filtersOpen || panel ? sheetSize : "closed"}
        style={{ "--sheet-height": filtersOpen || panel ? SHEET_HEIGHTS[sheetSize] : "0px" } as CSSProperties}>
        <aside id="map-filters" aria-label="Capas y filtros" data-open={filtersOpen}
          className="mv-filters mv-sheet z-20 flex w-[322px] shrink-0 flex-col overflow-hidden border-r border-night-700 bg-night-900/95">
          {filtersOpen && <SheetControls title="Capas y filtros" size={sheetSize} setSize={setSheetSize}
            onClose={() => setFiltersOpen(false)} contentId="map-filters-content" />}
          <div id="map-filters-content" className="mv-sheet-content min-h-0 flex-1 overflow-y-auto">
          <div className="border-b border-night-800 px-4 py-3">
            <p className="font-display text-[11px] uppercase tracking-[0.2em] text-mist-500">Filtro territorial</p>
            <select
              value={vereda}
              onChange={(e) => setVereda(e.target.value)}
              className="mt-2 w-full rounded-md border border-night-600 bg-night-950 px-2.5 py-2 text-[12.5px] text-mist-100 outline-none focus:border-amber-signal/70"
            >
              <option value="todas">Todo el corregimiento</option>
              {VEREDAS_OFICIALES.map((v) => (
                <option key={v.sourceKey} value={v.vereda ?? v.nombre}>
                  {v.vereda ?? v.nombre}
                </option>
              ))}
            </select>
            <p className="mt-2 text-[11px] leading-snug text-mist-500">
              Asignación por proximidad a puntos de referencia veredales. Los polígonos oficiales (Decreto 346/2000)
              se incorporan por importación GeoJSON.
            </p>
          </div>

          <section className="border-b border-night-800 px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="font-display text-[11px] uppercase tracking-[0.2em] text-mist-500">Explorar por ejes</p>
              {activeTaxonomyCount > 0 && (
                <button
                  className="text-[10px] text-teal-signal underline"
                  onClick={() => setTaxonomyFilters({ vocaciones: [], productos: [], modalidades: [], funciones_red: [] })}
                >
                  limpiar ({activeTaxonomyCount})
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[10.5px] leading-snug text-mist-500">
              Un mismo lugar puede tener varios ejes sin duplicar su geometría. Dentro de cada grupo las opciones se combinan con OR; entre grupos, con AND.
            </p>
            <div className="mt-2 space-y-1">
              {TAXONOMY_GROUPS.map((group) => {
                const selected = taxonomyFilters[group.property];
                return (
                  <details key={group.scheme} className="rounded-md border border-night-800 bg-night-950/40">
                    <summary className="flex cursor-pointer list-none items-center gap-2 px-2.5 py-2 text-[11.5px] text-mist-200">
                      <span className="flex-1">{group.label}</span>
                      {selected.length > 0 && (
                        <span className="rounded-full bg-teal-signal/15 px-1.5 text-[9.5px] font-bold text-teal-signal">{selected.length}</span>
                      )}
                      <span className="text-mist-500">⌄</span>
                    </summary>
                    <div className="border-t border-night-800 px-2.5 py-2">
                      <p className="mb-2 text-[10px] leading-snug text-mist-500">{group.helper}</p>
                      <ul className="max-h-52 space-y-1 overflow-y-auto">
                        {group.terms.map((term) => (
                          <li key={term.code}>
                            <label className="flex cursor-pointer items-start gap-2 rounded px-1 py-1 text-[11px] text-mist-300 hover:bg-night-800/70">
                              <input
                                type="checkbox"
                                checked={selected.includes(term.code)}
                                onChange={() => toggleTaxonomyFilter(group.property, term.code)}
                                className="mt-0.5 accent-teal-signal"
                              />
                              <span>{term.label}</span>
                            </label>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                );
              })}
            </div>
          </section>

          <div className="px-4 py-3">
            <div className="flex items-center justify-between">
              <p className="font-display text-[11px] uppercase tracking-[0.2em] text-mist-500">Capas temáticas</p>
              <div className="flex gap-1">
                <button
                  className="rounded border border-night-600 px-1.5 py-0.5 text-[10px] text-mist-400 hover:border-teal-signal hover:text-teal-signal"
                  onClick={() => setVisible(capas.map((c) => c.slug))}
                >
                  todas
                </button>
                <button
                  className="rounded border border-night-600 px-1.5 py-0.5 text-[10px] text-mist-400 hover:border-coral hover:text-coral"
                  onClick={() => setVisible([])}
                >
                  ninguna
                </button>
              </div>
            </div>

            {grupos.map((grupo) => {
              const items = capasPorGrupo[grupo.id] ?? [];
              if (!items.length) return null;
              const objetos = items.reduce((a, c) => a + c.estadisticas.total, 0);
              return (
                <section key={grupo.id} className="mt-3">
                  <header className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ background: grupo.color }} />
                    <h2 className="font-display text-[12.5px] font-semibold tracking-wide text-mist-100">
                      {grupo.nombre}
                    </h2>
                    <span className="ml-auto font-mono text-[10px] text-mist-500">{objetos}</span>
                  </header>
                  <p className="mb-1.5 mt-0.5 text-[10.5px] leading-snug text-mist-500">{grupo.blurb}</p>
                  <ul className="space-y-1">
                    {items.map((capa) => (
                      <li key={capa.slug}>
                        <div
                          className={`group flex items-center gap-2 rounded-md border px-2 py-1.5 transition ${
                            visible.includes(capa.slug)
                              ? "border-night-600 bg-night-800/80"
                              : "border-transparent bg-night-950/40 hover:border-night-700"
                          }`}
                        >
                          <button
                            onClick={() => toggleCapa(capa.slug)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            title={capa.descripcion ?? capa.nombre}
                          >
                            <span
                              className="grid h-4 w-4 shrink-0 place-items-center rounded-[3px] border text-[9px] font-bold transition"
                              style={{
                                borderColor: visible.includes(capa.slug) ? capa.color : "#263744",
                                background: visible.includes(capa.slug) ? capa.color : "transparent",
                                color: "#08111a",
                              }}
                            >
                              {visible.includes(capa.slug) ? "✓" : ""}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[12.5px] text-mist-100">{capa.nombre}</span>
                              <span className="block truncate font-mono text-[10px] text-mist-500">
                                {capa.estadisticas.total} obj · {capa.geometrias.join("/")}
                                {capa.estadisticas.porVerificar ? ` · ${capa.estadisticas.porVerificar} por verificar` : ""}
                              </span>
                            </span>
                          </button>
                          {capa.estadisticas.aportesPendientes > 0 && (
                            <span
                              className="rounded-full bg-amber-signal/20 px-1.5 text-[9.5px] font-bold text-amber-signal"
                              title="Aportes pendientes"
                            >
                              {capa.estadisticas.aportesPendientes}
                            </span>
                          )}
                          <button
                            onClick={() => {
                              if (!visible.includes(capa.slug)) toggleCapa(capa.slug);
                              setFitLayer({ slug: capa.slug, nonce: nextNonce() });
                            }}
                            className="rounded border border-night-700 px-1.5 py-0.5 text-[10px] text-mist-400 opacity-100 transition lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 hover:border-teal-signal hover:text-teal-signal"
                            title="Encuadrar capa"
                          >
                            zoom
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}

            {EDITING_ENABLED && (
            <button
              onClick={() => setPanel("nueva-capa")}
              className="mt-4 w-full rounded-md border border-dashed border-night-600 px-3 py-2 text-[12px] text-mist-400 transition hover:border-amber-signal hover:text-amber-signal"
            >
              + Agregar nueva capa temática
            </button>
            )}
          </div>

          <div className="mt-auto border-t border-night-800 px-4 py-3">
            <p className="font-display text-[11px] uppercase tracking-[0.2em] text-mist-500">Red de caminos</p>
            <ul className="mt-2 space-y-1">
              {ROAD_CLASSES.map((cls) => (
                <li key={cls.id} className="flex items-center gap-2 text-[11px] text-mist-400">
                  <span className="h-[3px] w-7 rounded-full" style={{ background: cls.color }} />
                  {cls.nombre}
                </li>
              ))}
            </ul>
          </div>
          </div>
        </aside>

        <main aria-label="Mapa interactivo" className="mv-map-main relative min-w-0 flex-1">
          <MapView
            basemapId={basemapId}
            data={data}
            visible={visible}
            capas={capas.map((c) => ({ slug: c.slug, color: c.color, geometrias: c.geometrias }))}
            highlight={selected ? String(selected.properties?.feature_id ?? selected.id) : null}
            focus={focus}
            fitLayer={fitLayer}
            pickMode={pickMode || (panel === "comunidad" && communityPicking)}
            pickedPoint={panel === "comunidad" && communityPoint.ok ? communityPoint.point : picked}
            onPick={(coords) => {
              if (panel === "comunidad" && communityPicking) {
                setCommunityDraft(previous => ({ ...previous, coordinates: formatCommunityCoordinates(coords) }));
                setCommunityPicking(false);
                setSheetSize("partial");
              } else setPicked(coords);
            }}
            onSelect={openFeature}
            terrain3d={terrain3d}
            hillshade={hillshade}
          />
          {cargando && (
            <div className="absolute inset-x-0 top-0 h-0.5 overflow-hidden">
              <div className="mv-progress h-full w-full" />
            </div>
          )}
          {error && (
            <div className="absolute inset-x-4 top-4 rounded-md border border-coral/60 bg-night-950/95 px-4 py-3 text-[12.5px] text-coral">
              {error}
              <button className="ml-3 underline" onClick={() => void loadAll(vereda)}>
                reintentar
              </button>
            </div>
          )}
          <div className="mv-map-stats pointer-events-none absolute bottom-3 left-3 rounded-md border border-night-700 bg-night-950/85 px-3 py-2 text-[11px] text-mist-400 backdrop-blur">
            <span className="font-display font-semibold text-mist-100">{totalObjetos}</span> objetos ·{" "}
            <span className="font-display font-semibold text-mist-100">{capas.length}</span> capas ·{" "}
            <span className="font-display font-semibold text-mist-100">{visible.length}</span> activas
            {stats ? (
              <>
                {" "}· <span className="text-teal-signal">{stats.resumen.verificados}</span> verificados en OSM ·{" "}
                {EDITING_ENABLED && <><span className="text-amber-signal">{pendientes}</span> aportes por moderar</>}
              </>
            ) : null}
          </div>
        </main>

        {panel && (
          <aside id={informationOpen ? "information-panel" : undefined} aria-label={panelTitle} onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); closePanel(); } }} className="mv-details mv-sheet z-20 flex w-[400px] shrink-0 flex-col overflow-hidden border-l border-night-700 bg-night-900">
            <SheetControls key={informationOpen ? "information" : panel} title={panelTitle} size={sheetSize} setSize={setSheetSize}
              onClose={closePanel} contentId="map-panel-content" />
            <div className="mv-desktop-panel-heading flex shrink-0 items-center justify-between border-b border-night-800 px-4 py-3">
              <h2 className="font-display text-[13px] font-bold uppercase tracking-[0.16em] text-mist-100">
                {panelTitle}
              </h2>
              <button
                onClick={closePanel}
                className="rounded border border-night-700 px-2 py-0.5 text-[11px] text-mist-400 hover:border-coral hover:text-coral"
              >
                cerrar ✕
              </button>
            </div>
            {informationOpen && <InformationTabs current={panel} onChange={tab => {
              setInformationTab(tab);
              setCommunityPicking(false);
              setPanelState(tab);
              document.getElementById("map-panel-content")?.scrollTo({ top: 0 });
            }} />}
            <div id="map-panel-content" className="mv-sheet-content min-h-0 flex-1 overflow-y-auto px-4 py-4">
              <div id={informationOpen ? "information-content" : undefined}
                role={informationOpen ? "tabpanel" : undefined}
                aria-labelledby={informationOpen ? `information-tab-${panel}` : undefined}
                tabIndex={informationOpen ? 0 : undefined}>
              {panel === "comunidad" && <CommunityPanel draft={communityDraft} onChange={setCommunityDraft}
                picking={communityPicking} onPick={() => {
                  setCommunityPicking(!communityPicking);
                  if (!communityPicking && window.matchMedia("(max-width: 1023px)").matches) setSheetSize("collapsed");
                }} onClearCoordinates={() => { setCommunityDraft(previous => ({ ...previous, coordinates: "" })); setCommunityPicking(false); }} />}
              {panel === "detalle" && (
                <DetallePanel
                  readOnly={!EDITING_ENABLED}
                  feature={selected}
                  capas={capas}
                  onClose={() => setPanel(null)}
                  onEdit={(feature) => {
                    setSelected(feature);
                    setPicked(null);
                    setPickMode(false);
                    setPanel("aportar");
                  }}
                  onEliminar={async (id) => {
                    try {
                      await api.eliminarFeature(id);
                      notify("ok", "Objeto retirado del mapa.");
                      setSelected(null);
                      setPanel(null);
                      await loadFeatures(vereda);
                      await refreshStats();
                    } catch (err) {
                      notify("error", err instanceof Error ? err.message : "No se pudo eliminar");
                    }
                  }}
                />
              )}
              {EDITING_ENABLED && panel === "aportar" && (
                <AportarPanel
                  key={selected ? `feature-${selected.id}` : "new-feature"}
                  capas={capas}
                  capaInicial={selected?.properties?.layer_slug ? String(selected.properties.layer_slug) : undefined}
                  nombreInicial={selected ? String(selected.properties?.nombre ?? "") : undefined}
                  featureOriginal={selected}
                  pickMode={pickMode}
                  setPickMode={setPickMode}
                  picked={picked}
                  setPicked={setPicked}
                  veredas={VEREDAS_OFICIALES.map((v) => v.vereda ?? v.nombre)}
                  onDone={async (mensaje) => {
                    notify("ok", mensaje);
                    setPickMode(false);
                    setPicked(null);
                    setPanel("moderacion");
                    await refreshAportes();
                    await refreshStats();
                    await loadFeatures(vereda);
                  }}
                  onError={(mensaje) => notify("error", mensaje)}
                />
              )}
              {EDITING_ENABLED && panel === "importar" && (
                <ImportarPanel
                  capas={capas}
                  onDone={async (resumen) => {
                    notify(
                      "ok",
                      `Importación lista: ${resumen.creados} nuevos, ${resumen.actualizados} actualizados, ${resumen.rechazados} rechazados.`,
                    );
                    await loadAll(vereda);
                  }}
                  onError={(mensaje) => notify("error", mensaje)}
                />
              )}
              {EDITING_ENABLED && panel === "nueva-capa" && (
                <NuevaCapaPanel
                  grupos={grupos}
                  onDone={async () => {
                    notify("ok", "Capa creada. Ya puede importarle datos o recibir aportes.");
                    await loadAll(vereda);
                    setPanel("importar");
                  }}
                  onError={(mensaje) => notify("error", mensaje)}
                />
              )}
              {EDITING_ENABLED && panel === "moderacion" && (
                <ModeracionPanel
                  aportes={aportes}
                  onRefresh={refreshAportes}
                  onModerar={async (id, estado, nota) => {
                    try {
                      const res = await api.moderar(id, { estado, notaModeracion: nota, revisor: "moderador-piloto" });
                      notify(
                        "ok",
                        estado === "aprobada"
                          ? `Aprobada y publicada en ${res.capa ?? "la capa"}.`
                          : "Aporte rechazado y archivado.",
                      );
                      await refreshAportes();
                      await loadFeatures(vereda);
                      await refreshStats();
                    } catch (err) {
                      notify("error", err instanceof Error ? err.message : "No se pudo moderar");
                    }
                  }}
                  onVer={(aporte) => {
                    if (!aporte.anchor) return;
                    setFocus({ lon: aporte.anchor.lon, lat: aporte.anchor.lat, zoom: 15.6, nonce: nextNonce() });
                    if (!visible.includes(aporte.capaSlug ?? "")) toggleCapa(aporte.capaSlug ?? "");
                  }}
                />
              )}
              {panel === "datos" && (
                <DatosPanel
                  readOnly={!EDITING_ENABLED}
                  stats={stats}
                  onSincronizar={async () => {
                    try {
                      const res = await api.sincronizar();
                      notify(
                        "ok",
                        `Sincronización OSM: ${res.totalCreados} nuevos, ${res.totalActualizados} actualizados.`,
                      );
                      await loadAll(vereda);
                    } catch (err) {
                      notify("error", err instanceof Error ? err.message : "Fallo la sincronización");
                    }
                  }}
                />
              )}
              {panel === "investigacion" && <InvestigacionPanel onError={(m) => notify("error", m)} />}
              </div>
            </div>
          </aside>
        )}
      </div>

      {toast && (
        <div
          className={`mv-pop fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-md border px-4 py-2.5 text-[12.5px] shadow-2xl ${
            toast.tipo === "ok"
              ? "border-teal-signal/60 bg-night-900 text-teal-signal"
              : toast.tipo === "error"
                ? "border-coral/60 bg-night-900 text-coral"
                : "border-night-600 bg-night-900 text-mist-200"
          }`}
        >
          {toast.texto}
        </div>
      )}
      <span className="sr-only">
        Límites del mapa: {MAP_BOUNDS[0].join(",")} a {MAP_BOUNDS[1].join(",")} · {ESTADO_LABELS.publicado}
      </span>
    </div>
  );
}

function HeaderButton({
  children,
  onClick,
  active,
  badge,
  accent,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  badge?: number;
  accent?: "coral" | "amber";
  title?: string;
}) {
  const accentClasses =
    accent === "coral"
      ? "border-coral/50 text-coral hover:bg-coral/10"
      : accent === "amber"
        ? "border-amber-signal/50 text-amber-signal hover:bg-amber-signal/10"
        : "border-night-600 text-mist-300 hover:border-teal-signal hover:text-teal-signal";
  return (
    <button
      title={title}
      onClick={onClick}
      className={`relative rounded-md border px-2.5 py-2 text-[12px] font-medium transition ${
        active ? "border-teal-signal bg-teal-signal/15 text-teal-signal" : accentClasses
      }`}
    >
      {children}
      {badge ? (
        <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-amber-signal px-1 text-[9.5px] font-bold text-night-950">
          {badge}
        </span>
      ) : null}
    </button>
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
