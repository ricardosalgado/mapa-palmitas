/**
 * Vocabulario controlado para filtros transversales. Las capas heredadas siguen
 * siendo colecciones de presentación; estos términos clasifican cada entidad
 * sin duplicar su geometría.
 */
export type TaxonomyProperty = "vocaciones" | "productos" | "modalidades" | "funciones_red";
export type TaxonomyScheme = "vocation" | "product" | "modality" | "network_function";

export type TaxonomyValues = Record<TaxonomyProperty, string[]>;
export type TaxonomyTermDefinition = {
  scheme: TaxonomyScheme;
  property: TaxonomyProperty;
  code: string;
  label: string;
  description: string;
  order: number;
};

export const EMPTY_TAXONOMY_VALUES: TaxonomyValues = {
  vocaciones: [],
  productos: [],
  modalidades: [],
  funciones_red: [],
};

export const TAXONOMY_TERMS: TaxonomyTermDefinition[] = [
  { scheme: "vocation", property: "vocaciones", code: "produccion_campesina", label: "Producción campesina", description: "Producción agrícola, pecuaria u otras actividades productivas rurales.", order: 10 },
  { scheme: "vocation", property: "vocaciones", code: "agroturismo", label: "Agroturismo", description: "Experiencias de visita vinculadas a una unidad productiva rural.", order: 20 },
  { scheme: "vocation", property: "vocaciones", code: "gastronomia", label: "Gastronomía", description: "Oferta de comidas, bebidas o experiencias gastronómicas.", order: 30 },
  { scheme: "vocation", property: "vocaciones", code: "hospedaje_posada", label: "Hospedaje y posada", description: "Alojamiento rural o servicio de hospedaje.", order: 40 },
  { scheme: "vocation", property: "vocaciones", code: "cultura_memoria", label: "Cultura y memoria", description: "Patrimonio, prácticas culturales, historia o memoria local.", order: 50 },
  { scheme: "vocation", property: "vocaciones", code: "recreacion", label: "Recreación", description: "Lugar o experiencia recreativa reportada o verificada.", order: 60 },
  { scheme: "vocation", property: "vocaciones", code: "avistamiento_naturaleza", label: "Avistamiento de naturaleza", description: "Observación de aves, flora, fauna o paisaje.", order: 70 },
  { scheme: "vocation", property: "vocaciones", code: "comercializacion_campesina", label: "Comercialización campesina", description: "Venta directa o circuitos cortos de productos rurales.", order: 80 },
  { scheme: "vocation", property: "vocaciones", code: "transformacion_agroalimentaria", label: "Transformación agroalimentaria", description: "Transformación local de productos agropecuarios.", order: 90 },
  { scheme: "vocation", property: "vocaciones", code: "educacion_ambiental", label: "Educación ambiental", description: "Actividad educativa sobre el ambiente o el territorio.", order: 100 },
  { scheme: "vocation", property: "vocaciones", code: "apicultura", label: "Apicultura", description: "Producción apícola o experiencia asociada a la apicultura.", order: 110 },

  { scheme: "product", property: "productos", code: "cafe", label: "Café", description: "Café y sus procesos productivos o de transformación.", order: 10 },
  { scheme: "product", property: "productos", code: "cana_panela", label: "Caña y panela", description: "Caña panelera, trapiche y productos derivados.", order: 20 },
  { scheme: "product", property: "productos", code: "frutas", label: "Frutas", description: "Frutales y productos derivados.", order: 30 },
  { scheme: "product", property: "productos", code: "hortalizas", label: "Hortalizas", description: "Hortalizas y productos derivados.", order: 40 },
  { scheme: "product", property: "productos", code: "ganaderia", label: "Ganadería", description: "Producción pecuaria bovina u otras actividades ganaderas.", order: 50 },
  { scheme: "product", property: "productos", code: "miel", label: "Miel y productos apícolas", description: "Miel, cera u otros productos de la apicultura.", order: 60 },

  { scheme: "modality", property: "modalidades", code: "caminata_suave", label: "Caminata suave", description: "Recorrido a pie de baja exigencia, pendiente de datos de distancia y condiciones.", order: 10 },
  { scheme: "modality", property: "modalidades", code: "trekking", label: "Trekking", description: "Recorrido de senderismo que requiere más tiempo o esfuerzo; publicar solo con validación.", order: 20 },
  { scheme: "modality", property: "modalidades", code: "trail_running", label: "Trail running", description: "Carrera por senderos; requiere validación del itinerario y condiciones.", order: 30 },
  { scheme: "modality", property: "modalidades", code: "ciclomontanismo", label: "Ciclomontañismo", description: "Recorrido en bicicleta de montaña; requiere validación del acceso.", order: 40 },
  { scheme: "modality", property: "modalidades", code: "cabalgata", label: "Cabalgata", description: "Recorrido a caballo con acceso y operador verificados.", order: 50 },

  { scheme: "network_function", property: "funciones_red", code: "conectividad_veredal", label: "Conectividad veredal", description: "Función de conexión cotidiana entre sectores o veredas; no implica una ruta turística.", order: 10 },
  { scheme: "network_function", property: "funciones_red", code: "movilidad_carga", label: "Movilidad de carga", description: "Conexión usada para transporte de productos o carga.", order: 20 },
  { scheme: "network_function", property: "funciones_red", code: "acceso_a_equipamientos", label: "Acceso a equipamientos", description: "Conexión hacia equipamientos o servicios locales.", order: 30 },
  { scheme: "network_function", property: "funciones_red", code: "camino_patrimonial", label: "Camino patrimonial", description: "Camino reconocido como patrimonial por una fuente identificada.", order: 40 },
];

export const TAXONOMY_GROUPS: {
  scheme: TaxonomyScheme;
  property: TaxonomyProperty;
  label: string;
  helper: string;
  terms: TaxonomyTermDefinition[];
}[] = [
  {
    scheme: "vocation",
    property: "vocaciones",
    label: "Vocaciones y experiencias",
    helper: "Economía campesina, turismo, cultura y recreación.",
    terms: TAXONOMY_TERMS.filter((term) => term.scheme === "vocation"),
  },
  {
    scheme: "product",
    property: "productos",
    label: "Productos y cadenas",
    helper: "Producto o cadena productiva; distinto de la vocación del lugar.",
    terms: TAXONOMY_TERMS.filter((term) => term.scheme === "product"),
  },
  {
    scheme: "modality",
    property: "modalidades",
    label: "Modalidades de recorrido",
    helper: "Modalidades declaradas; no se infieren solo por la geometría del camino.",
    terms: TAXONOMY_TERMS.filter((term) => term.scheme === "modality"),
  },
  {
    scheme: "network_function",
    property: "funciones_red",
    label: "Función de la red",
    helper: "Conectividad y movilidad, separadas del uso deportivo.",
    terms: TAXONOMY_TERMS.filter((term) => term.scheme === "network_function"),
  },
];

const TERMS_BY_SCHEME = new Map(
  TAXONOMY_TERMS.map((term) => [`${term.scheme}:${term.code}`, term]),
);

const PROPERTY_ALIASES: Record<TaxonomyProperty, string[]> = {
  vocaciones: ["vocaciones", "vocations", "vocation", "vocacion"],
  productos: ["productos", "products", "product", "cadenas_productivas", "cadena_productiva"],
  modalidades: ["modalidades", "modalities", "modality", "modalidad"],
  funciones_red: ["funciones_red", "network_functions", "network_function", "funcion_red"],
};

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function stringsFrom(value: unknown): string[] {
  if (Array.isArray(value)) return value.flatMap(stringsFrom);
  if (typeof value === "string") return value.split(/[;,|]/).map((item) => item.trim()).filter(Boolean);
  return [];
}

function canonicalTerm(scheme: TaxonomyScheme, value: string): string | null {
  const normalized = normalizeText(value);
  const exact = TERMS_BY_SCHEME.get(`${scheme}:${normalized}`);
  if (exact) return exact.code;
  return TAXONOMY_TERMS.find(
    (term) => term.scheme === scheme && normalizeText(term.label) === normalized,
  )?.code ?? null;
}

/** Lee solo códigos conocidos; los valores libres no entran a los filtros. */
export function normalizeTaxonomyValues(properties: Record<string, unknown> | null | undefined): TaxonomyValues {
  const source = properties ?? {};
  const nested = source.taxonomies && typeof source.taxonomies === "object"
    ? (source.taxonomies as Record<string, unknown>)
    : {};
  const result: TaxonomyValues = { ...EMPTY_TAXONOMY_VALUES };

  for (const group of TAXONOMY_GROUPS) {
    const aliases = PROPERTY_ALIASES[group.property];
    const key = aliases.find((candidate) => Object.prototype.hasOwnProperty.call(source, candidate))
      ?? aliases.find((candidate) => Object.prototype.hasOwnProperty.call(nested, candidate));
    if (!key) continue;
    const container = Object.prototype.hasOwnProperty.call(source, key) ? source : nested;
    result[group.property] = [...new Set(
      stringsFrom(container[key])
        .map((value) => canonicalTerm(group.scheme, value))
        .filter((value): value is string => Boolean(value)),
    )];
  }

  return result;
}

function textValue(properties: Record<string, unknown>, ...keys: string[]): string {
  for (const key of keys) {
    const value = properties[key];
    if (typeof value === "string" && value.trim()) return value.trim().toLowerCase();
  }
  return "";
}

/**
 * Añade etiquetas conservadoras a las entidades heredadas que aún no tenían
 * taxonomías. Los casos ambiguos quedan sin etiqueta para curaduría humana.
 */
export function deriveTaxonomyValues(
  layerSlug: string,
  properties: Record<string, unknown> | null | undefined,
): TaxonomyValues {
  const source = properties ?? {};
  const explicit = normalizeTaxonomyValues(source);
  const result: TaxonomyValues = { ...explicit };
  const nested = source.etiquetas_osm && typeof source.etiquetas_osm === "object"
    ? (source.etiquetas_osm as Record<string, unknown>)
    : {};
  const category = textValue(source, "categoria", "category");
  const service = textValue(source, "servicio", "service") || String(nested.amenity ?? "").toLowerCase();
  const tourism = textValue(source, "tourism") || String(nested.tourism ?? "").toLowerCase();

  const hasExplicit = (property: TaxonomyProperty) =>
    PROPERTY_ALIASES[property].some((key) => Object.prototype.hasOwnProperty.call(source, key)) ||
    (source.taxonomies && typeof source.taxonomies === "object" &&
      PROPERTY_ALIASES[property].some((key) => Object.prototype.hasOwnProperty.call(source.taxonomies, key)));

  if (!hasExplicit("vocaciones")) {
    if (layerSlug === "alojamiento-posadas" || /tourism=(guest_house|hotel|hostel|chalet|camp_site)/.test(category)) {
      result.vocaciones.push("hospedaje_posada");
    }
    if (layerSlug === "gastronomia" || ["restaurant", "cafe", "fast_food", "food_court"].includes(service) || /amenity=(restaurant|cafe|fast_food)/.test(category)) {
      result.vocaciones.push("gastronomia");
    }
    if (layerSlug === "fincas-vocacion-turistica") {
      // Un polígono/uso agrícola no prueba que el lugar ofrezca turismo.
      result.vocaciones.push("produccion_campesina");
    }
    if (layerSlug === "patrimonio-historico-cultural") result.vocaciones.push("cultura_memoria");
    if (layerSlug === "miradores-paisajisticos") result.vocaciones.push("recreacion");
    if (tourism === "farmstay" || tourism === "farm" || /tourism=farm(stay)?/.test(category)) {
      result.vocaciones.push("agroturismo");
    }
  }

  if (!hasExplicit("productos")) {
    const productionText = [
      source.producto,
      source.product,
      source.crop,
      source.cultivo,
      source.cadena_productiva,
      nested.crop,
      nested.produce,
    ].filter((value) => typeof value === "string").join(" ").toLowerCase();
    if (/cafe|coffee/.test(productionText)) result.productos.push("cafe");
    if (/cana|sugar_cane|panela/.test(productionText)) result.productos.push("cana_panela");
    if (/fruit|fruta|citrus|banana|platano/.test(productionText)) result.productos.push("frutas");
    if (/vegetable|hortaliza|vegetal/.test(productionText)) result.productos.push("hortalizas");
    if (/cattle|livestock|ganader|bovine/.test(productionText)) result.productos.push("ganaderia");
    if (/honey|miel|bee|apicultur/.test(productionText)) result.productos.push("miel");
  }

  if (!hasExplicit("modalidades")) {
    const routeText = [source.modalidad_ruta, source.route_activity, source.activity]
      .filter((value) => typeof value === "string")
      .join(" ")
      .toLowerCase();
    if (/caminata_suave|easy_hike/.test(routeText)) result.modalidades.push("caminata_suave");
    if (/trekking|hiking_route/.test(routeText)) result.modalidades.push("trekking");
    if (/trail_running/.test(routeText)) result.modalidades.push("trail_running");
    if (/ciclomontanismo|mountain_bik/.test(routeText)) result.modalidades.push("ciclomontanismo");
    if (/cabalgata|horseback/.test(routeText)) result.modalidades.push("cabalgata");
  }

  if (!hasExplicit("funciones_red") && layerSlug === "red-vial-caminos") {
    const highway = textValue(source, "via", "highway") || String(nested.highway ?? "").toLowerCase();
    if (["track", "path", "bridleway", "footway", "steps", "tertiary", "unclassified"].includes(highway)) {
      result.funciones_red.push("conectividad_veredal");
    }
  }

  for (const group of TAXONOMY_GROUPS) {
    result[group.property] = [...new Set(result[group.property].filter((code) =>
      Boolean(TERMS_BY_SCHEME.get(`${group.scheme}:${code}`)),
    ))];
  }
  return result;
}

export function taxonomyTermLabel(scheme: TaxonomyScheme, code: string): string {
  return TERMS_BY_SCHEME.get(`${scheme}:${code}`)?.label ?? code;
}

export function taxonomyPropertiesPresent(properties: Record<string, unknown> | null | undefined): boolean {
  const source = properties ?? {};
  const nested = source.taxonomies && typeof source.taxonomies === "object"
    ? (source.taxonomies as Record<string, unknown>)
    : {};
  return TAXONOMY_GROUPS.some((group) =>
    PROPERTY_ALIASES[group.property].some((key) => Object.prototype.hasOwnProperty.call(source, key) || Object.prototype.hasOwnProperty.call(nested, key)),
  );
}
