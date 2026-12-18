"use client";

import { useEffect, useMemo, useState } from "react";
import { PUBLIC_CONTACT_FIELDS, publicContactHref } from "@/lib/public-feature-properties";
import { ESTADO_LABELS, PLANNING_INSTRUMENTS } from "@/lib/catalog";
import { normalizeTaxonomyValues, TAXONOMY_GROUPS, type TaxonomyProperty, type TaxonomyValues } from "@/lib/taxonomy";
import { api, type Aporte, type Capa, type Fuente, type GeoFeature, type Grupo, type Stats } from "@/lib/client";

/* ------------------------------------------------------------- primitivas UI */

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="font-display text-[10.5px] uppercase tracking-[0.16em] text-mist-500">{label}</span>
      <div className="mt-1">{children}</div>
      {hint && <span className="mt-1 block text-[10.5px] leading-snug text-mist-500">{hint}</span>}
    </label>
  );
}

const inputClass =
  "w-full rounded-md border border-night-600 bg-night-950 px-2.5 py-2 text-[12.5px] text-mist-100 placeholder:text-mist-500 outline-none focus:border-teal-signal/70";

export function Btn({
  children,
  onClick,
  variant = "ghost",
  disabled,
  type = "button",
  full,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger" | "warn";
  disabled?: boolean;
  type?: "button" | "submit";
  full?: boolean;
}) {
  const styles = {
    primary: "border-teal-signal/60 bg-teal-signal/15 text-teal-signal hover:bg-teal-signal/25",
    ghost: "border-night-600 text-mist-300 hover:border-teal-signal hover:text-teal-signal",
    danger: "border-coral/60 text-coral hover:bg-coral/10",
    warn: "border-amber-signal/60 text-amber-signal hover:bg-amber-signal/10",
  }[variant];
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-md border px-3 py-2 text-[12px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${styles} ${
        full ? "w-full" : ""
      }`}
    >
      {children}
    </button>
  );
}

export function Badge({ texto, tono = "slate" }: { texto: string; tono?: "slate" | "teal" | "amber" | "coral" | "lime" }) {
  const tones = {
    slate: "border-night-600 text-mist-400",
    teal: "border-teal-signal/50 text-teal-signal",
    amber: "border-amber-signal/50 text-amber-signal",
    coral: "border-coral/50 text-coral",
    lime: "border-lime-signal/50 text-lime-signal",
  }[tono];
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${tones}`}>
      {texto}
    </span>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mt-5 font-display text-[11px] uppercase tracking-[0.2em] text-mist-500 first:mt-0">{children}</h3>
  );
}

/* --------------------------------------------------------------- ficha objeto */

const IGNORED_PROPS = new Set([
  ...Object.keys(PUBLIC_CONTACT_FIELDS),
  "__feature",
  "layer_slug",
  "layer_nombre",
  "layer_color",
  "grupo",
  "nombre",
  "descripcion",
  "categoria",
  "estado",
  "precision",
  "vereda",
  "fuente",
  "fuente_url",
  "aportado_por",
  "actualizado",
  "feature_id",
  "etiquetas_osm",
  "vocaciones",
  "productos",
  "modalidades",
  "funciones_red",
]);

export function DetallePanel({
  readOnly = true,
  feature,
  capas,
  onClose,
  onEdit,
  onEliminar,
}: {
  readOnly?: boolean;
  feature: GeoFeature | null;
  capas: Capa[];
  onClose: () => void;
  onEdit: (feature: GeoFeature) => void;
  onEliminar: (id: number) => Promise<void>;
}) {
  const [confirmando, setConfirmando] = useState(false);
  if (!feature) {
    return (
      <div className="text-[12.5px] text-mist-400">
        <p>Haga clic sobre un objeto del mapa para ver su ficha.</p>
        <p className="mt-2 text-[11.5px] text-mist-500">
          Cada ficha muestra su fuente, su estado de verificación y permite proponer correcciones.
        </p>
      </div>
    );
  }
  const props = feature.properties ?? {};
  const capa = capas.find((c) => c.slug === props.layer_slug);
  const extras = Object.entries(props).filter(([k, v]) => !IGNORED_PROPS.has(k) && v !== null && v !== "");
  const contacts = Object.entries(PUBLIC_CONTACT_FIELDS).flatMap(([key, label]) => {
    const value = props[key];
    return typeof value === "string" && value.trim() ? [{ key, label, value, href: publicContactHref(key, value) }] : [];
  });
  const sourceHref = typeof props.fuente_url === "string" ? publicContactHref("fuente_url", props.fuente_url) : null;
  const estado = String(props.estado ?? "publicado");
  const taxonomies = normalizeTaxonomyValues(props);
  const taxonomyGroups = TAXONOMY_GROUPS.filter((group) => taxonomies[group.property].length > 0);
  const tono =
    estado === "verificado_osm" ? "teal" : estado === "por_verificar" ? "amber" : estado === "publicado" ? "lime" : "slate";

  return (
    <div className="space-y-3">
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          {capa && <Badge texto={capa.nombre} tono="slate" />}
          <Badge texto={ESTADO_LABELS[estado] ?? estado} tono={tono as "teal"} />
          {props.precision ? <Badge texto={`precisión: ${String(props.precision)}`} tono="slate" /> : null}
        </div>
        <h2 className="mt-2 font-display text-[19px] font-bold leading-tight text-mist-100">{String(props.nombre)}</h2>
        {props.categoria ? <p className="font-mono text-[11px] text-teal-signal">{String(props.categoria)}</p> : null}
      </div>

      {props.descripcion ? <p className="text-[12.5px] leading-relaxed text-mist-300">{String(props.descripcion)}</p> : null}

      {taxonomyGroups.length > 0 && (
        <>
          <SectionTitle>Ejes asociados</SectionTitle>
          <div className="space-y-2 rounded-md border border-night-800 bg-night-950/40 p-3">
            {taxonomyGroups.map((group) => (
              <div key={group.scheme}>
                <p className="mb-1 text-[10px] uppercase tracking-wider text-mist-500">{group.label}</p>
                <div className="flex flex-wrap gap-1">
                  {taxonomies[group.property].map((code) => (
                    <Badge
                      key={code}
                      texto={group.terms.find((term) => term.code === code)?.label ?? code}
                      tono={group.scheme === "modality" ? "teal" : group.scheme === "network_function" ? "amber" : "slate"}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <dl className="grid grid-cols-2 gap-2 rounded-md border border-night-700 bg-night-950/60 p-3 text-[11.5px]">
        <Info label="Vereda" value={props.vereda ? String(props.vereda) : "por asignar"} />
        <Info
          label="Coordenadas"
          value={firstCoordText(feature.geometry?.coordinates)}
        />
        {props.aportado_por ? <Info label="Aportado por" value={String(props.aportado_por)} /> : null}
        <Info label="Tipo geometría" value={feature.geometry?.type ?? "—"} />
      </dl>

      {contacts.length > 0 && <section aria-label="Contacto público del lugar">
        <SectionTitle>Contacto público del lugar</SectionTitle>
        <dl className="space-y-2 rounded-md border border-night-800 bg-night-950/40 p-3 text-[12px]">
          {contacts.map(({ key, label, value, href }) => <div key={key}>
            <dt className="text-mist-500">{label}</dt>
            <dd className="break-words text-mist-200">{href ? <a href={href}
              target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer"
              className="inline-block py-1 text-teal-signal underline">{value}</a> : value}</dd>
          </div>)}
        </dl>
        <p className="mt-2 text-[11px] text-mist-500">Datos de contacto del lugar o servicio, según su fuente. Su disponibilidad puede cambiar.</p>
      </section>}

      {extras.length > 0 && (
        <>
          <SectionTitle>Atributos</SectionTitle>
          <dl className="space-y-1 rounded-md border border-night-800 bg-night-950/40 p-3 font-mono text-[11px]">
            {extras.slice(0, 24).map(([key, value]) => (
              <div key={key} className="flex gap-2">
                <dt className="w-32 shrink-0 text-mist-500">{key}</dt>
                <dd className="min-w-0 flex-1 break-words text-mist-200">{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}

      <SectionTitle>Procedencia</SectionTitle>
      <p className="text-[11.5px] leading-relaxed text-mist-400">{String(props.fuente ?? "—")}</p>
      {sourceHref ? (
        <a
          href={sourceHref}
          target="_blank"
          rel="noreferrer"
          className="inline-block text-[11.5px] text-teal-signal underline hover:text-mist-100"
        >
          Abrir fuente original ↗
        </a>
      ) : null}

      <div className="flex flex-wrap gap-2 pt-1">
        {!readOnly && <Btn variant="primary" onClick={() => onEdit(feature)}>
          Proponer corrección
        </Btn>}
        <Btn onClick={onClose}>Cerrar</Btn>
        {!readOnly && (confirmando ? (
          <span className="flex items-center gap-2">
            <Btn variant="danger" onClick={() => void onEliminar(feature.id)}>
              Confirmar retiro
            </Btn>
            <Btn onClick={() => setConfirmando(false)}>cancelar</Btn>
          </span>
        ) : (
          <Btn variant="danger" onClick={() => setConfirmando(true)}>
            Retirar objeto
          </Btn>
        ))}
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-display text-[10px] uppercase tracking-[0.14em] text-mist-500">{label}</dt>
      <dd className="mt-0.5 break-words text-mist-200">{value}</dd>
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

function firstCoordText(coordinates: unknown): string {
  const stack = coordinates as unknown;
  const find = (value: unknown): string | null => {
    if (!Array.isArray(value)) return null;
    if (typeof value[0] === "number" && typeof value[1] === "number") {
      return `${value[1].toFixed(5)}, ${value[0].toFixed(5)}`;
    }
    for (const item of value) {
      const found = find(item);
      if (found) return found;
    }
    return null;
  };
  return find(stack) ?? "—";
}

/* ----------------------------------------------------------------- aportar */

const CATEGORIAS: Record<string, string[]> = {
  "alojamiento-posadas": ["tourism=guest_house", "tourism=hotel", "tourism=hostel", "tourism=cabin", "tourism=camp_site"],
  "fincas-vocacion-turistica": ["tourism=farmstay", "Agroturismo / finca cafetera", "landuse=farmyard", "Reserva natural privada"],
  "patrimonio-historico-cultural": ["historic=monument", "historic=memorial", "amenity=place_of_worship", "Casa patrimonial", "Sitio de memoria"],
  gastronomia: ["amenity=restaurant", "amenity=cafe", "amenity=bar", "Parador / estadero"],
  "comercio-abastecimiento": ["shop=convenience", "shop=supermarket", "amenity=marketplace", "amenity=fuel", "amenity=atm"],
  "salud-educacion-servicios": ["amenity=school", "amenity=clinic", "amenity=pharmacy", "amenity=police", "office=government"],
  "transporte-movilidad": ["highway=bus_stop", "Paradero veredal", "Punto de encuentro de caminantes"],
  "naturaleza-paisaje": ["natural=peak", "natural=waterfall", "natural=spring", "tourism=viewpoint"],
  "miradores-paisajisticos": ["tourism=viewpoint", "Mirador natural"],
  "veredas-oficiales": ["Centro poblado", "Sede de la JAL", "Salón comunal"],
  "veredas-centros-poblados": ["place=hamlet", "place=locality", "place=village"],
  "red-vial-caminos": ["Camino veredal", "Sendero", "Placa huella", "highway=track"],
  hidrografia: ["Quebrada", "Nacimiento de agua", "Salto / cascada"],
  "limite-corregimiento": ["Límite veredal", "Mojón"],
};

export function AportarPanel({
  capas,
  capaInicial,
  nombreInicial,
  featureOriginal,
  pickMode,
  setPickMode,
  picked,
  setPicked,
  veredas,
  onDone,
  onError,
}: {
  capas: Capa[];
  capaInicial?: string;
  nombreInicial?: string;
  featureOriginal?: GeoFeature | null;
  pickMode: boolean;
  setPickMode: (v: boolean) => void;
  picked: [number, number] | null;
  setPicked: (v: [number, number] | null) => void;
  veredas: string[];
  onDone: (mensaje: string) => Promise<void>;
  onError: (mensaje: string) => void;
}) {
  const [layerSlug, setLayerSlug] = useState(capaInicial ?? "alojamiento-posadas");
  const originalProperties = featureOriginal?.properties;
  const [nombre, setNombre] = useState(String(originalProperties?.nombre ?? nombreInicial ?? ""));
  const [taxonomyValues, setTaxonomyValues] = useState<TaxonomyValues>(() => normalizeTaxonomyValues(originalProperties));
  const [categoria, setCategoria] = useState(String(originalProperties?.categoria ?? ""));
  const [descripcion, setDescripcion] = useState(String(originalProperties?.descripcion ?? ""));
  const [veredaSel, setVeredaSel] = useState(String(originalProperties?.vereda ?? ""));
  const [precision, setPrecision] = useState(String(originalProperties?.precision ?? "aproximada"));
  const [autor, setAutor] = useState("");
  const [contacto, setContacto] = useState("");
  const [modo, setModo] = useState<"propuesta" | "directo">("propuesta");
  const [enviando, setEnviando] = useState(false);

  const toggleTaxonomyValue = (property: TaxonomyProperty, code: string) => {
    setTaxonomyValues((current) => ({
      ...current,
      [property]: current[property].includes(code)
        ? current[property].filter((value) => value !== code)
        : [...current[property], code],
    }));
  };

  const capasEditables = useMemo(
    () => capas.filter((c) => c.editable !== false || c.slug === layerSlug),
    [capas, layerSlug],
  );
  const opciones = CATEGORIAS[layerSlug] ?? [];
  const isOriginalPoint = featureOriginal?.geometry?.type === "Point";
  const coordBase = isOriginalPoint && featureOriginal?.geometry
    ? (firstCoord(featureOriginal.geometry.coordinates) as [number, number] | null)
    : null;
  const coords = picked ?? coordBase;

  const submit = async () => {
    if (!nombre.trim()) return onError("Escriba el nombre del lugar.");
    if ((!featureOriginal || isOriginalPoint) && !coords) {
      return onError("Fije la posición: active el modo captura y haga clic en el mapa.");
    }
    setEnviando(true);
    try {
      const geometry = featureOriginal && !isOriginalPoint
        ? featureOriginal.geometry
        : coords
          ? { type: "Point", coordinates: [Number(coords[0].toFixed(6)), Number(coords[1].toFixed(6))] }
          : null;
      if (!geometry) return onError("No se pudo conservar la geometría original.");
      const payload: Record<string, unknown> = {
        layerSlug,
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        categoria: categoria || null,
        vereda: veredaSel || null,
        precision,
        autor: autor.trim() || "Anónimo",
        contacto: contacto.trim() || null,
        geometry,
        properties: taxonomyValues,
      };
      if (featureOriginal?.id) {
        await api.nuevaPropuesta({
          ...payload,
          tipo: "correccion",
          properties: {
            feature_id: featureOriginal.id,
            osm_id: featureOriginal.properties?.osm_id ?? null,
            vereda: veredaSel || null,
            ...taxonomyValues,
          },
        });
        await onDone("Corrección enviada a la cola de moderación.");
      } else if (modo === "directo") {
        await api.aportar({ ...payload, publicarDirecto: true });
        await onDone("Objeto publicado en el mapa con estado 'por verificar'.");
      } else {
        const res = await api.aportar(payload);
        await onDone(res.mensaje ?? "Aporte recibido.");
      }
    } catch (err) {
      onError(err instanceof Error ? err.message : "No se pudo enviar el aporte");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-3">
      {featureOriginal ? (
        <div className="rounded-md border border-amber-signal/40 bg-amber-signal/5 px-3 py-2 text-[11.5px] text-amber-signal">
          Corrección propuesta sobre <strong>{String(featureOriginal.properties?.nombre ?? "")}</strong> (objeto #
          {featureOriginal.id}).
        </div>
      ) : (
        <p className="text-[12px] leading-relaxed text-mist-400">
          Cualquier habitante, prestador turístico o visitante puede aportar. Los aportes entran a la cola de
          moderación con su autor y su precisión declarada; al aprobarse se publican en la capa correspondiente.
        </p>
      )}

      {featureOriginal && !isOriginalPoint ? (
        <div className="rounded-md border border-night-700 bg-night-950/60 p-3 text-[11.5px] leading-relaxed text-mist-400">
          Se conservará la geometría original ({featureOriginal.geometry?.type ?? "sin geometría"}). Este formulario
          permite corregir atributos y etiquetas, pero no reemplaza trazados de rutas ni polígonos por un punto.
        </div>
      ) : (
        <div className="rounded-md border border-night-700 bg-night-950/60 p-3">
          <div className="flex items-center justify-between">
            <span className="font-display text-[11px] uppercase tracking-[0.16em] text-mist-500">Posición</span>
            <Btn variant={pickMode ? "primary" : "ghost"} onClick={() => setPickMode(!pickMode)}>
              {pickMode ? "Capturando… (clic en el mapa)" : "Activar captura"}
            </Btn>
          </div>
          <p className="mt-2 font-mono text-[12px] text-teal-signal">
            {coords ? `${Number(coords[1]).toFixed(5)}, ${Number(coords[0]).toFixed(5)}` : "sin posición"}
          </p>
          {picked && (
            <button className="mt-1 text-[11px] text-mist-500 underline hover:text-coral" onClick={() => setPicked(null)}>
              limpiar punto capturado
            </button>
          )}
        </div>
      )}

      <Field label="Capa temática">
        <select
          value={layerSlug}
          onChange={(e) => setLayerSlug(e.target.value)}
          className={inputClass}
          disabled={Boolean(featureOriginal)}
        >
          {capasEditables.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nombre}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Nombre del lugar">
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} placeholder="Ej. Posada rural La Frisola" />
      </Field>
      <Field label="Categoría" hint="Se guarda como etiqueta; use valores OSM cuando existan para interoperar.">
        <input list={`cat-${layerSlug}`} value={categoria} onChange={(e) => setCategoria(e.target.value)} className={inputClass} placeholder="Ej. tourism=guest_house" />
        <datalist id={`cat-${layerSlug}`}>
          {opciones.map((o) => (
            <option key={o} value={o} />
          ))}
        </datalist>
      </Field>
      <section className="space-y-2 rounded-md border border-night-700 bg-night-950/50 p-3">
        <div>
          <p className="font-display text-[10.5px] uppercase tracking-[0.16em] text-mist-500">Ejes y etiquetas</p>
          <p className="mt-1 text-[10.5px] leading-snug text-mist-500">
            Seleccione solo etiquetas sustentadas por la fuente o validadas. Una finca agrícola no se marca como agroturística sin oferta confirmada; una ruta no implica permiso de paso.
          </p>
        </div>
        {TAXONOMY_GROUPS.map((group) => (
          <details key={group.scheme} className="rounded border border-night-800 bg-night-950/60">
            <summary className="flex cursor-pointer list-none items-center gap-2 px-2 py-1.5 text-[11px] text-mist-200">
              <span className="flex-1">{group.label}</span>
              {taxonomyValues[group.property].length > 0 && (
                <span className="rounded-full bg-teal-signal/15 px-1.5 text-[9px] font-bold text-teal-signal">{taxonomyValues[group.property].length}</span>
              )}
            </summary>
            <div className="max-h-44 overflow-y-auto border-t border-night-800 px-2 py-1.5">
              {group.terms.map((term) => (
                <label key={term.code} className="flex cursor-pointer items-start gap-2 py-1 text-[10.5px] text-mist-300">
                  <input
                    type="checkbox"
                    checked={taxonomyValues[group.property].includes(term.code)}
                    onChange={() => toggleTaxonomyValue(group.property, term.code)}
                    className="mt-0.5 accent-teal-signal"
                  />
                  <span>{term.label}</span>
                </label>
              ))}
            </div>
          </details>
        ))}
      </section>
      <Field label="Descripción">
        <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} className={inputClass} placeholder="Servicios, acceso, horarios, contacto, historia del lugar…" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Vereda">
          <select value={veredaSel} onChange={(e) => setVeredaSel(e.target.value)} className={inputClass}>
            <option value="">Sin declarar</option>
            {veredas.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Precisión de la posición">
          <select value={precision} onChange={(e) => setPrecision(e.target.value)} className={inputClass}>
            <option value="exacta">Exacta (GPS en campo)</option>
            <option value="aproximada">Aproximada (clic en mapa)</option>
            <option value="por_georreferenciar">Por georreferenciar</option>
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Su nombre o colectividad">
          <input value={autor} onChange={(e) => setAutor(e.target.value)} className={inputClass} placeholder="Ej. JAL Palmitas" />
        </Field>
        <Field label="Contacto (opcional)">
          <input value={contacto} onChange={(e) => setContacto(e.target.value)} className={inputClass} placeholder="correo o teléfono" />
        </Field>
      </div>
      {!featureOriginal && (
        <Field label="Modalidad">
          <div className="flex gap-2">
            <Btn variant={modo === "propuesta" ? "primary" : "ghost"} onClick={() => setModo("propuesta")} full>
              Propuesta (pasa por moderación)
            </Btn>
            <Btn variant={modo === "directo" ? "warn" : "ghost"} onClick={() => setModo("directo")} full>
              Publicar directo (por verificar)
            </Btn>
          </div>
        </Field>
      )}
      <Btn variant="primary" full disabled={enviando} onClick={() => void submit()}>
        {enviando ? "Enviando…" : featureOriginal ? "Enviar corrección" : "Enviar aporte"}
      </Btn>
    </div>
  );
}

/* --------------------------------------------------------------- importar */

export function ImportarPanel({
  capas,
  onDone,
  onError,
}: {
  capas: Capa[];
  onDone: (resumen: { creados: number; actualizados: number; rechazados: number }) => Promise<void>;
  onError: (mensaje: string) => void;
}) {
  const [modo, setModo] = useState<"existente" | "nueva">("existente");
  const [layerSlug, setLayerSlug] = useState(capas[0]?.slug ?? "");
  const [nombreCapa, setNombreCapa] = useState("");
  const [slugCapa, setSlugCapa] = useState("");
  const [grupoCapa, setGrupoCapa] = useState("turismo");
  const [colorCapa, setColorCapa] = useState("#56cfe1");
  const [texto, setTexto] = useState("");
  const [fuente, setFuente] = useState("");
  const [estado, setEstado] = useState("publicado");
  const [enviando, setEnviando] = useState(false);

  const submit = async () => {
    let geojson: unknown;
    try {
      geojson = JSON.parse(texto);
    } catch {
      return onError("El texto no es un GeoJSON válido.");
    }
    setEnviando(true);
    try {
      const res = await api.importar({
        geojson,
        layerSlug: modo === "existente" ? layerSlug : undefined,
        nuevaCapa:
          modo === "nueva"
            ? { nombre: nombreCapa, slug: slugCapa, grupo: grupoCapa, color: colorCapa, descripcion: `Capa creada por importación desde ${fuente || "fuente externa"}` }
            : undefined,
        fuente: fuente || "Importación manual GeoJSON",
        estado,
        actor: "administrador-piloto",
      });
      setTexto("");
      await onDone(res.resumen);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Falló la importación");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-[12px] leading-relaxed text-mist-400">
        Insumo único para alimentar el mapa: <strong className="text-mist-100">GeoJSON</strong>. Sirve para descargar
        datos de GeoMedellín / ArcGIS Hub, exportar desde QGIS o uMap, o cargar tracks GPS. Los objetos se actualizan
        por <span className="font-mono text-teal-signal">source_key</span>, así que re-importar no duplica.
      </p>

      <div className="flex gap-2">
        <Btn variant={modo === "existente" ? "primary" : "ghost"} full onClick={() => setModo("existente")}>
          Capa existente
        </Btn>
        <Btn variant={modo === "nueva" ? "primary" : "ghost"} full onClick={() => setModo("nueva")}>
          Crear capa nueva
        </Btn>
      </div>

      {modo === "existente" ? (
        <Field label="Capa destino">
          <select value={layerSlug} onChange={(e) => setLayerSlug(e.target.value)} className={inputClass}>
            {capas.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.nombre}
              </option>
            ))}
          </select>
        </Field>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Nombre de la capa">
            <input value={nombreCapa} onChange={(e) => setNombreCapa(e.target.value)} className={inputClass} placeholder="Ej. Límites veredales oficiales" />
          </Field>
          <Field label="Slug (opcional)">
            <input value={slugCapa} onChange={(e) => setSlugCapa(e.target.value)} className={inputClass} placeholder="limites-veredales" />
          </Field>
          <Field label="Grupo">
            <select value={grupoCapa} onChange={(e) => setGrupoCapa(e.target.value)} className={inputClass}>
              {Object.entries({
                territorio: "Territorio y límites",
                movilidad: "Movilidad y caminos",
                turismo: "Turismo y hospedaje",
                servicios: "Bienes y servicios",
                cultura: "Cultura y patrimonio",
                ambiental: "Ambiental y topográfico",
              }).map(([id, nombre]) => (
                <option key={id} value={id}>
                  {nombre}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Color">
            <input type="color" value={colorCapa} onChange={(e) => setColorCapa(e.target.value)} className="h-9 w-full rounded-md border border-night-600 bg-night-950" />
          </Field>
        </div>
      )}

      <Field label="GeoJSON (FeatureCollection o arreglo de Features)">
        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          rows={8}
          spellCheck={false}
          className={`${inputClass} font-mono text-[11px]`}
          placeholder={'{"type":"FeatureCollection","features":[{"type":"Feature","properties":{"nombre":"Salto La Cangreja"},"geometry":{"type":"Point","coordinates":[-75.69,6.32]}}]}'}
        />
      </Field>
      <div className="flex items-center gap-2">
        <label className="flex-1 cursor-pointer rounded-md border border-dashed border-night-600 px-3 py-2 text-center text-[11.5px] text-mist-400 hover:border-teal-signal hover:text-teal-signal">
          cargar archivo .geojson
          <input
            type="file"
            accept=".geojson,.json,application/geo+json"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setTexto(await file.text());
            }}
          />
        </label>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fuente / procedencia">
          <input value={fuente} onChange={(e) => setFuente(e.target.value)} className={inputClass} placeholder="GeoMedellín, QGIS, GPS, uMap…" />
        </Field>
        <Field label="Estado del dato">
          <select value={estado} onChange={(e) => setEstado(e.target.value)} className={inputClass}>
            <option value="publicado">Publicado</option>
            <option value="verificado_osm">Verificado (fuente autorizada)</option>
            <option value="por_verificar">Por verificar</option>
          </select>
        </Field>
      </div>
      <Btn variant="primary" full disabled={enviando || !texto.trim()} onClick={() => void submit()}>
        {enviando ? "Importando…" : "Importar al mapa"}
      </Btn>
      <p className="text-[10.5px] leading-snug text-mist-500">
        Validación automática: geometría GeoJSON válida y ubicación dentro de la ventana del corregimiento. Los
        rechazos se reportan con su motivo.
      </p>
    </div>
  );
}

/* ------------------------------------------------------------ nueva capa */

export function NuevaCapaPanel({
  grupos,
  onDone,
  onError,
}: {
  grupos: Grupo[];
  onDone: () => Promise<void>;
  onError: (mensaje: string) => void;
}) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [grupo, setGrupo] = useState("turismo");
  const [color, setColor] = useState("#ff6f59");
  const [geometrias, setGeometrias] = useState<string[]>(["Point"]);
  const [fuente, setFuente] = useState("");
  const [enviando, setEnviando] = useState(false);

  const toggleGeom = (g: string) =>
    setGeometrias((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]));

  return (
    <div className="space-y-3">
      <p className="text-[12px] leading-relaxed text-mist-400">
        El mapa es permanente y extensible: cada capa nueva queda disponible en el visor, en la API y para recepción de
        aportes ciudadanos, sin desplegar código.
      </p>
      <Field label="Nombre del tema">
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} className={inputClass} placeholder="Ej. Artesanías y oficios tradicionales" />
      </Field>
      <Field label="Descripción">
        <textarea value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={3} className={inputClass} placeholder="Qué contiene, para qué sirve, quién la mantiene" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Grupo">
          <select value={grupo} onChange={(e) => setGrupo(e.target.value)} className={inputClass}>
            {grupos.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nombre}
              </option>
            ))}
            <option value="otros">Otros temas</option>
          </select>
        </Field>
        <Field label="Color">
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-full rounded-md border border-night-600 bg-night-950" />
        </Field>
      </div>
      <Field label="Geometrías admitidas">
        <div className="flex gap-2">
          {["Point", "LineString", "Polygon"].map((g) => (
            <Btn key={g} variant={geometrias.includes(g) ? "primary" : "ghost"} full onClick={() => toggleGeom(g)}>
              {g === "Point" ? "Punto" : g === "LineString" ? "Línea" : "Polígono"}
            </Btn>
          ))}
        </div>
      </Field>
      <Field label="Fuente responsable">
        <input value={fuente} onChange={(e) => setFuente(e.target.value)} className={inputClass} placeholder="Ej. Gerencia de Corregimientos / comunidad" />
      </Field>
      <Btn
        variant="primary"
        full
        disabled={enviando || !nombre.trim() || !geometrias.length}
        onClick={async () => {
          setEnviando(true);
          try {
            await api.crearCapa({ nombre, descripcion, grupo, color, geometrias, fuente, actor: "administrador-piloto" });
            await onDone();
          } catch (err) {
            onError(err instanceof Error ? err.message : "No se pudo crear la capa");
          } finally {
            setEnviando(false);
          }
        }}
      >
        {enviando ? "Creando…" : "Crear capa"}
      </Btn>
    </div>
  );
}

/* ------------------------------------------------------------- moderación */

export function ModeracionPanel({
  aportes,
  onRefresh,
  onModerar,
  onVer,
}: {
  aportes: Aporte[];
  onRefresh: () => Promise<void>;
  onModerar: (id: number, estado: "aprobada" | "rechazada", nota: string) => Promise<void>;
  onVer: (aporte: Aporte) => void;
}) {
  const [nota, setNota] = useState<Record<number, string>>({});
  const [procesando, setProcesando] = useState<number | null>(null);
  useEffect(() => {
    void onRefresh();
  }, [onRefresh]);

  if (!aportes.length) {
    return <p className="text-[12.5px] text-mist-400">No hay aportes pendientes. La cola está al día.</p>;
  }

  return (
    <div className="space-y-3">
      <p className="text-[12px] leading-relaxed text-mist-400">
        Rol moderador (JAL, Gerencia de Corregimientos, academia). Aprobar publica el objeto en su capa con atribución
        al autor; rechazar lo archiva con nota.
      </p>
      {aportes.map((aporte) => (
        <article key={aporte.id} className="mv-card rounded-md border border-night-700 bg-night-950/60 p-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-[14px] font-semibold text-mist-100">{aporte.nombre}</h3>
              <p className="font-mono text-[10.5px] text-mist-500">
                #{aporte.id} · {aporte.tipo} · {aporte.capa ?? aporte.capaSlug}
              </p>
            </div>
            <Badge
              texto={aporte.estado}
              tono={aporte.estado === "pendiente" ? "amber" : aporte.estado === "aprobada" ? "lime" : "coral"}
            />
          </div>
          {aporte.descripcion ? <p className="mt-2 text-[12px] leading-relaxed text-mist-300">{aporte.descripcion}</p> : null}
          <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
            <Info label="Autor" value={aporte.autor ?? "Anónimo"} />
            <Info label="Precisión" value={aporte.precision} />
            <Info label="Contacto" value={aporte.contacto ?? "—"} />
            <Info label="Recibido" value={new Date(aporte.createdAt).toLocaleDateString("es-CO")} />
          </dl>
          {aporte.properties?.demostracion ? (
            <p className="mt-2 rounded border border-amber-signal/30 bg-amber-signal/5 px-2 py-1 text-[10.5px] text-amber-signal">
              Propuesta de demostración del flujo colaborativo: verifique en campo antes de aprobar.
            </p>
          ) : null}
          {aporte.notaModeracion ? (
            <p className="mt-2 text-[11px] text-mist-400">
              <span className="text-mist-500">Nota: </span>
              {aporte.notaModeracion}
            </p>
          ) : null}
          {aporte.estado === "pendiente" && (
            <>
              <textarea
                rows={2}
                value={nota[aporte.id] ?? ""}
                onChange={(e) => setNota({ ...nota, [aporte.id]: e.target.value })}
                placeholder="Nota de moderación (opcional)"
                className={`${inputClass} mt-2 text-[11.5px]`}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Btn
                  variant="primary"
                  disabled={procesando === aporte.id}
                  onClick={async () => {
                    setProcesando(aporte.id);
                    await onModerar(aporte.id, "aprobada", nota[aporte.id] ?? "");
                    setProcesando(null);
                  }}
                >
                  Aprobar y publicar
                </Btn>
                <Btn
                  variant="danger"
                  disabled={procesando === aporte.id}
                  onClick={async () => {
                    setProcesando(aporte.id);
                    await onModerar(aporte.id, "rechazada", nota[aporte.id] ?? "No cumple criterios");
                    setProcesando(null);
                  }}
                >
                  Rechazar
                </Btn>
                {aporte.anchor && <Btn onClick={() => onVer(aporte)}>Ver en el mapa</Btn>}
              </div>
            </>
          )}
        </article>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ datos */

export function DatosPanel({ stats, onSincronizar, readOnly = true }: { stats: Stats | null; onSincronizar: () => Promise<void>; readOnly?: boolean }) {
  const [sync, setSync] = useState(false);
  if (!stats) return <p className="text-[12.5px] text-mist-400">Cargando inventario…</p>;
  const maxCapa = Math.max(1, ...stats.porCapa.map((c) => c.total));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2">
        <Kpi label="Capas activas" value={stats.resumen.capas} />
        <Kpi label="Objetos en el mapa" value={stats.resumen.objetos} />
        <Kpi label="Verificados en OSM" value={stats.resumen.verificados} tone="teal" />
        <Kpi label="Por verificar en campo" value={stats.resumen.porVerificar} tone="amber" />
        <Kpi label="Fuentes/repositorios" value={stats.resumen.fuentes} />
        <Kpi label="Veredas oficiales" value={stats.resumen.veredasOficiales} />
      </div>

      <SectionTitle>Objetos por capa</SectionTitle>
      <ul className="space-y-1">
        {stats.porCapa.map((capa) => (
          <li key={capa.slug} className="flex items-center gap-2 text-[11.5px]">
            <span className="w-44 shrink-0 truncate text-mist-300">{capa.nombre}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-night-800">
              <span
                className="block h-full rounded-full bg-teal-signal/70"
                style={{ width: `${(capa.total / maxCapa) * 100}%` }}
              />
            </span>
            <span className="w-9 shrink-0 text-right font-mono text-mist-400">{capa.total}</span>
          </li>
        ))}
      </ul>

      <SectionTitle>Cobertura por vereda (referencial)</SectionTitle>
      <ul className="grid grid-cols-2 gap-1 text-[11.5px]">
        {stats.porVereda.slice(0, 12).map((v) => (
          <li key={v.vereda} className="flex justify-between gap-2 rounded border border-night-800 bg-night-950/50 px-2 py-1">
            <span className="truncate text-mist-300">{v.vereda}</span>
            <span className="font-mono text-mist-500">{v.total}</span>
          </li>
        ))}
      </ul>

      {!readOnly && <>
      <SectionTitle>Sincronización con OpenStreetMap</SectionTitle>
      <p className="text-[11.5px] leading-relaxed text-mist-400">
        Re-ejecuta la carga de los archivos generados por <span className="font-mono text-teal-signal">scripts/import-osm.py</span>{" "}
        (upsert por source_key). El agente de datos puede correrlo periódicamente para mantener el mapa vivo.
      </p>
      <Btn
        variant="primary"
        full
        disabled={sync}
        onClick={async () => {
          setSync(true);
          await onSincronizar();
          setSync(false);
        }}
      >
        {sync ? "Sincronizando…" : "Sincronizar ahora"}
      </Btn>
      </>}

      <SectionTitle>Importaciones recientes</SectionTitle>
      <ul className="space-y-1">
        {stats.importaciones.map((imp) => (
          <li key={imp.id} className="rounded border border-night-800 bg-night-950/50 px-2.5 py-1.5 text-[11px]">
            <p className="text-mist-200">{imp.detalle ?? imp.fuente}</p>
            <p className="font-mono text-[10px] text-mist-500">
              {imp.actor} · {new Date(imp.createdAt).toLocaleString("es-CO")}
            </p>
          </li>
        ))}
      </ul>

      <SectionTitle>Actividad</SectionTitle>
      <ul className="space-y-1">
        {stats.actividad.map((act) => (
          <li key={act.id} className="flex gap-2 text-[11px]">
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-signal" />
            <span className="text-mist-300">
              {act.detalle ?? act.accion}
              <span className="ml-1 font-mono text-[10px] text-mist-500">
                {new Date(act.createdAt).toLocaleString("es-CO")}
              </span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: number; tone?: "teal" | "amber" }) {
  const color = tone === "teal" ? "text-teal-signal" : tone === "amber" ? "text-amber-signal" : "text-mist-100";
  return (
    <div className="rounded-md border border-night-700 bg-night-950/60 px-3 py-2">
      <p className={`font-display text-[22px] font-bold leading-none ${color}`}>{value.toLocaleString("es-CO")}</p>
      <p className="mt-1 text-[10.5px] uppercase tracking-[0.12em] text-mist-500">{label}</p>
    </div>
  );
}

/* ---------------------------------------------------------- investigación */

export function InvestigacionPanel({ onError }: { onError: (mensaje: string) => void }) {
  const [informe, setInforme] = useState<Awaited<ReturnType<typeof api.informe>> | null>(null);
  const [fuentes, setFuentes] = useState<Fuente[]>([]);
  const [pestana, setPestana] = useState<"metodo" | "fuentes" | "planeacion" | "riesgos">("metodo");

  useEffect(() => {
    Promise.all([api.informe(), api.fuentes()])
      .then(([inf, fts]) => {
        setInforme(inf);
        setFuentes(fts.fuentes);
      })
      .catch((err) => onError(err instanceof Error ? err.message : "No se pudo cargar la investigación"));
  }, [onError]);

  if (!informe) return <p className="text-[12.5px] text-mist-400">Cargando informe de investigación…</p>;
  const r = informe.informe;

  const tipoLabel: Record<string, string> = {
    dato_oficial: "Dato oficial",
    comunidad: "Comunidad",
    herramienta: "Herramienta",
    repositorio: "Repositorio",
    documento: "Documento",
    geoservicio: "Geoservicio",
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-1.5">
        {(
          [
            ["metodo", "Método"],
            ["fuentes", `Fuentes (${fuentes.length})`],
            ["planeacion", "Planeación"],
            ["riesgos", "Riesgos"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            onClick={() => setPestana(id)}
            className={`rounded-md border px-2.5 py-1.5 text-[11.5px] font-semibold transition ${
              pestana === id ? "border-amber-signal/70 bg-amber-signal/10 text-amber-signal" : "border-night-700 text-mist-400 hover:text-mist-100"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {pestana === "metodo" && (
        <>
          <p className="rounded-md border border-amber-signal/30 bg-amber-signal/5 p-3 text-[12.5px] leading-relaxed text-mist-200">
            {r.resumen}
          </p>
          <div className="grid grid-cols-3 gap-2">
            <Kpi label="Capas" value={informe.estadoActual.capas} />
            <Kpi label="Fuentes" value={informe.estadoActual.fuentesRegistradas} tone="teal" />
            <Kpi label="Objetos" value={informe.estadoActual.objetosEnMapa} tone="amber" />
          </div>

          <SectionTitle>Qué existe hoy (hallazgos)</SectionTitle>
          <ul className="space-y-2">
            {r.hallazgos.map((h) => (
              <li key={h.titulo} className="mv-card rounded-md border border-night-700 bg-night-950/60 p-3">
                <h4 className="font-display text-[13px] font-semibold text-mist-100">{h.titulo}</h4>
                <p className="mt-1 text-[11.5px] leading-relaxed text-mist-300">{h.detalle}</p>
                {h.url ? (
                  <a href={h.url} target="_blank" rel="noreferrer" className="mt-1.5 inline-block text-[11px] text-teal-signal underline hover:text-mist-100">
                    abrir fuente ↗
                  </a>
                ) : null}
              </li>
            ))}
          </ul>

          <SectionTitle>Comparativa de métodos</SectionTitle>
          <ul className="space-y-2">
            {r.comparativa.map((c) => (
              <li key={c.opcion} className="rounded-md border border-night-800 bg-night-950/40 p-3">
                <h4 className={`font-display text-[12.5px] font-semibold ${c.opcion.includes("elegida") ? "text-teal-signal" : "text-mist-100"}`}>
                  {c.opcion}
                </h4>
                <p className="mt-1 text-[11px] text-mist-300">
                  <span className="text-lime-signal">A favor: </span>
                  {c.pros}
                </p>
                <p className="mt-1 text-[11px] text-mist-400">
                  <span className="text-coral">En contra: </span>
                  {c.contras}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-amber-signal">{c.veredicto}</p>
              </li>
            ))}
          </ul>

          <SectionTitle>Arquitectura implementada</SectionTitle>
          <ol className="space-y-1.5">
            {r.arquitectura.map((a) => (
              <li key={a.capa} className="rounded-md border border-night-800 bg-night-950/40 p-2.5">
                <p className="font-display text-[12px] font-semibold text-mist-100">{a.capa}</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-mist-400">{a.detalle}</p>
              </li>
            ))}
          </ol>

          <SectionTitle>Ruta de trabajo con agentes de IA</SectionTitle>
          <ol className="space-y-2">
            {r.roadmapAgentes.map((fase) => (
              <li key={fase.fase} className="mv-card relative rounded-md border border-night-700 bg-night-950/60 p-3">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-night-800 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-teal-signal">
                    {fase.fase}
                  </span>
                  <h4 className="font-display text-[13px] font-semibold text-mist-100">{fase.titulo}</h4>
                  <Badge texto={fase.estado} tono={fase.estado === "completada" ? "lime" : "amber"} />
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-mist-300">{fase.objetivo}</p>
                <ul className="mt-1.5 space-y-1">
                  {fase.tareas.map((t) => (
                    <li key={t} className="flex gap-2 text-[11px] text-mist-400">
                      <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-teal-signal" />
                      {t}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ol>

          <SectionTitle>Gobernanza del dato</SectionTitle>
          <ul className="space-y-1">
            {r.gobernanza.map((g) => (
              <li key={g} className="flex gap-2 text-[11.5px] leading-relaxed text-mist-300">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-signal" />
                {g}
              </li>
            ))}
          </ul>
        </>
      )}

      {pestana === "fuentes" && (
        <>
          <p className="text-[12px] leading-relaxed text-mist-400">
            Inventario de repositorios, geoservicios y documentos aprovechables, ordenados por prioridad. Se registra
            en la tabla <span className="font-mono text-teal-signal">sources</span> y puede ampliarse por API.
          </p>
          <ul className="space-y-2">
            {fuentes.map((f) => (
              <li key={f.id} className="mv-card rounded-md border border-night-700 bg-night-950/60 p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-display text-[13px] font-semibold text-mist-100">{f.nombre}</h4>
                    <p className="font-mono text-[10px] text-mist-500">
                      {tipoLabel[f.tipo] ?? f.tipo} · {f.formato} · prioridad {f.prioridad}
                    </p>
                  </div>
                  <Badge texto={f.prioridad === 1 ? "clave" : f.prioridad === 2 ? "alta" : "apoyo"} tono={f.prioridad === 1 ? "teal" : f.prioridad === 2 ? "amber" : "slate"} />
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-mist-300">{f.descripcion}</p>
                <p className="mt-1 text-[11px] leading-relaxed text-mist-400">
                  <span className="text-lime-signal">Cómo aprovecharla: </span>
                  {f.aprovechamiento}
                </p>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                  <span className="text-[10.5px] text-mist-500">{f.licencia}</span>
                  <a href={f.url} target="_blank" rel="noreferrer" className="truncate text-[11px] text-teal-signal underline hover:text-mist-100">
                    abrir ↗
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      {pestana === "planeacion" && (
        <>
          <p className="rounded-md border border-amber-signal/30 bg-amber-signal/5 p-3 text-[11.5px] leading-relaxed text-mist-300">
            Registro documental de consulta para el eje de planeación y gobernanza. No es una capa normativa ni asigna automáticamente permisos, restricciones o financiación a una geometría; cada acto y anexo espacial debe verificarse antes de publicarlo como determinante.
          </p>
          <ul className="space-y-2">
            {PLANNING_INSTRUMENTS.map((instrument) => {
              const tone = instrument.estado === "adoptado_publicado"
                ? "lime"
                : instrument.estado === "periodo_en_ejecucion"
                  ? "teal"
                  : instrument.estado === "historico_sustituido"
                    ? "slate"
                    : "amber";
              return (
                <li key={instrument.id} className="mv-card rounded-md border border-night-700 bg-night-950/60 p-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="font-display text-[13px] font-semibold text-mist-100">{instrument.titulo}</h4>
                      <p className="font-mono text-[10px] text-mist-500">{instrument.tipo} · {instrument.autoridad}</p>
                    </div>
                    <Badge texto={instrument.estadoLabel} tono={tone} />
                  </div>
                  <dl className="mt-2 space-y-1 text-[10.5px]">
                    <div><dt className="inline text-mist-500">Periodo: </dt><dd className="inline text-mist-300">{instrument.periodo}</dd></div>
                    <div><dt className="inline text-mist-500">Alcance: </dt><dd className="inline text-mist-300">{instrument.alcance}</dd></div>
                    <div><dt className="inline text-mist-500">Fuente consultada: </dt><dd className="inline text-mist-400">{instrument.fechaFuente}</dd></div>
                  </dl>
                  <p className="mt-2 text-[11px] leading-relaxed text-mist-400">{instrument.nota}</p>
                  <a href={instrument.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-[11px] text-teal-signal underline hover:text-mist-100">
                    abrir fuente oficial ↗
                  </a>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {pestana === "riesgos" && (
        <ul className="space-y-2">
          {r.riesgos.map((x) => (
            <li key={x.riesgo} className="rounded-md border border-night-700 bg-night-950/60 p-3">
              <h4 className="font-display text-[12.5px] font-semibold text-coral">{x.riesgo}</h4>
              <p className="mt-1 text-[11.5px] leading-relaxed text-mist-300">
                <span className="text-lime-signal">Mitigación: </span>
                {x.mitigacion}
              </p>
            </li>
          ))}
          <li className="rounded-md border border-night-700 bg-night-950/60 p-3 text-[11.5px] leading-relaxed text-mist-400">
            <span className="font-display text-[12px] font-semibold text-mist-100">Atribución del visor: </span>
            los datos derivados de OpenStreetMap se usan bajo ODbL 1.0 (© colaboradores de OpenStreetMap); los datos del
            Distrito de Medellín bajo CC BY-SA 4.0 (GeoMedellín – DAP). Las teselas base son de OpenStreetMap, OpenTopoMap y
            Esri con su respectivo crédito; el modelo de elevación proviene de AWS Terrain Tiles (datos abiertos).
          </li>
        </ul>
      )}
    </div>
  );
}
