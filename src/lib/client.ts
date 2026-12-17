import type { TaxonomyValues } from "@/lib/taxonomy";

export type Geometry = { type: string; coordinates: unknown };

export type FeatureFilters = Partial<TaxonomyValues> & { vereda?: string };

export type Grupo = { id: string; nombre: string; color: string; blurb: string };

export type Capa = {
  id: number;
  slug: string;
  nombre: string;
  descripcion: string | null;
  grupo: string;
  geometrias: string[];
  color: string;
  icono: string;
  orden: number;
  visiblePorDefecto: boolean;
  editable: boolean;
  fuente: string | null;
  licencia: string | null;
  activa: boolean;
  estadisticas: {
    total: number;
    verificados: number;
    porVerificar: number;
    aportesPendientes: number;
  };
};

export type GeoFeature = {
  type: "Feature";
  id: number;
  properties: Record<string, unknown> & {
    nombre: string;
    layer_slug?: string | null;
    layer_nombre?: string | null;
    layer_color?: string | null;
    grupo?: string | null;
    estado?: string | null;
    precision?: string | null;
    vereda?: string | null;
    categoria?: string | null;
    descripcion?: string | null;
    fuente?: string | null;
    fuente_url?: string | null;
    aportado_por?: string | null;
    feature_id?: number;
    via?: string;
    cuerpo_agua?: string;
    vereda_referencial?: string;
    vocaciones?: string[];
    productos?: string[];
    modalidades?: string[];
    funciones_red?: string[];
  };
  geometry: Geometry | null;
};

export type CapasGeoJSON = Record<string, { type: "FeatureCollection"; features: GeoFeature[] }>;

export type Aporte = {
  id: number;
  layerId: number;
  capa?: string;
  capaSlug?: string;
  capaColor?: string;
  grupo?: string;
  tipo: string;
  nombre: string;
  descripcion: string | null;
  categoria: string | null;
  geometry: Geometry | null;
  properties: Record<string, unknown>;
  estado: string;
  autor: string | null;
  contacto: string | null;
  precision: string;
  notaModeracion: string | null;
  revisor: string | null;
  createdAt: string;
  anchor?: { lon: number; lat: number } | null;
};

export type Stats = {
  resumen: {
    capas: number;
    objetos: number;
    verificados: number;
    porVerificar: number;
    publicados: number;
    fuentes: number;
    veredasOficiales: number;
  };
  porCapa: { slug: string; nombre: string; grupo: string; total: number }[];
  porGrupo: { id: string; nombre: string; color: string; blurb: string; capas: number; objetos: number }[];
  porEstado: { estado: string; total: number }[];
  porVereda: { vereda: string; total: number }[];
  aportes: { estado: string; total: number }[];
  actividad: { id: number; accion: string; entidad: string | null; detalle: string | null; actor: string; createdAt: string }[];
  importaciones: { id: number; fuente: string; detalle: string | null; totalFeatures: number; creados: number; actualizados: number; actor: string; createdAt: string }[];
};

export type Fuente = {
  id: number;
  nombre: string;
  tipo: string;
  url: string;
  descripcion: string | null;
  aprovechamiento: string | null;
  licencia: string | null;
  formato: string | null;
  prioridad: number;
};

async function handle<T>(response: Response): Promise<T> {
  const text = await response.text();
  const data: unknown = text ? JSON.parse(text) : {};
  if (!response.ok) {
    const message = (data as { error?: string })?.error ?? `Error ${response.status}`;
    throw new Error(message);
  }
  return data as T;
}

export const api = {
  capas: () => fetch("/api/layers", { cache: "no-store" }).then((r) => handle<{ grupos: Grupo[]; capas: Capa[] }>(r)),
  features: (filters: FeatureFilters = {}) => {
    const params = new URLSearchParams();
    if (filters.vereda && filters.vereda !== "todas") params.set("vereda", filters.vereda);
    for (const key of ["vocaciones", "productos", "modalidades", "funciones_red"] as const) {
      const values = filters[key];
      if (values?.length) params.set(key, values.join(","));
    }
    const query = params.toString();
    return fetch(`/api/features${query ? `?${query}` : ""}`, { cache: "no-store" }).then((r) =>
      handle<{ tipo: string; capas: CapasGeoJSON; veredas?: string[] }>(r),
    );
  },
  buscar: (q: string) =>
    fetch(`/api/features?q=${encodeURIComponent(q)}`, { cache: "no-store" }).then((r) =>
      handle<{ resultados: (GeoFeature & { anchor: { lon: number; lat: number } })[] }>(r),
    ),
  aportes: (estado?: string) =>
    fetch(`/api/contributions${estado ? `?estado=${estado}` : ""}`, { cache: "no-store" }).then((r) =>
      handle<{ aportes: Aporte[] }>(r),
    ),
  moderar: (id: number, payload: { estado: string; notaModeracion?: string; revisor?: string }) =>
    fetch(`/api/contributions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ aporte: Aporte; publicado: GeoFeature | null; capa?: string; eliminado?: boolean }>(r)),
  aportar: (payload: Record<string, unknown>) =>
    fetch("/api/features", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ modo: string; mensaje?: string; aporte?: Aporte; feature?: GeoFeature }>(r)),
  nuevaPropuesta: (payload: Record<string, unknown>) =>
    fetch("/api/contributions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ aporte: Aporte }>(r)),
  crearCapa: (payload: Record<string, unknown>) =>
    fetch("/api/layers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ capa: Capa }>(r)),
  importar: (payload: Record<string, unknown>) =>
    fetch("/api/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ resumen: { recibidos: number; creados: number; actualizados: number; rechazados: number }; motivosRechazo: string[]; capa: Capa }>(r)),
  actualizarFeature: (id: number, payload: Record<string, unknown>) =>
    fetch(`/api/features/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then((r) => handle<{ feature: GeoFeature }>(r)),
  eliminarFeature: (id: number) =>
    fetch(`/api/features/${id}`, { method: "DELETE" }).then((r) => handle<{ eliminado: number }>(r)),
  stats: () => fetch("/api/stats", { cache: "no-store" }).then((r) => handle<Stats>(r)),
  fuentes: () => fetch("/api/sources", { cache: "no-store" }).then((r) => handle<{ fuentes: Fuente[] }>(r)),
  informe: () =>
    fetch("/api/research", { cache: "no-store" }).then((r) =>
      handle<{
        informe: {
          titulo: string;
          resumen: string;
          hallazgos: { titulo: string; detalle: string; url?: string }[];
          comparativa: { opcion: string; pros: string; contras: string; veredicto: string }[];
          arquitectura: { capa: string; detalle: string }[];
          roadmapAgentes: { fase: string; titulo: string; objetivo: string; tareas: string[]; estado: string }[];
          gobernanza: string[];
          riesgos: { riesgo: string; mitigacion: string }[];
        };
        estadoActual: { capas: number; fuentesRegistradas: number; objetosEnMapa: number };
      }>(r),
    ),
  sincronizar: () => fetch("/api/admin/sync?actor=visor", { method: "POST" }).then((r) => handle<{ totalCreados: number; totalActualizados: number; detalle: { capa: string; creados: number; actualizados: number }[] }>(r)),
};
