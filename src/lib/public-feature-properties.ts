// Cartographic attributes and place/service contact channels approved by the
// owner for publication. This is not the private contact of a contribution author.
const PUBLIC_KEYS = new Set([
  "ancho_m", "carriles", "cuerpo_agua", "elevacion_m", "limite", "lugar",
  "metodo_vereda", "natural", "nivel_admin", "ocio", "oficina", "osm_id",
  "propuesta", "referencia", "religion", "servicio", "superficie", "tipo_pista",
  "turismo", "uso_suelo", "vereda_referencial", "via", "horario", "operador",
]);

export const PUBLIC_CONTACT_FIELDS = {
  telefono: "Teléfono",
  direccion: "Dirección",
  numero: "Número",
  sitio_web: "Sitio web",
  correo: "Correo público",
  facebook: "Facebook",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
} as const;

// Explicit projection of useful OSM tags, never the entire imported tag object.
const CONTACT_ALIASES: Record<keyof typeof PUBLIC_CONTACT_FIELDS, string[]> = {
  telefono: ["telefono", "phone", "contact:phone", "contact:mobile"],
  direccion: ["direccion", "addr:street"],
  numero: ["numero", "addr:housenumber"],
  sitio_web: ["sitio_web", "website", "contact:website", "web"],
  correo: ["correo", "email", "contact:email"],
  facebook: ["facebook", "contact:facebook"],
  instagram: ["instagram", "contact:instagram"],
  whatsapp: ["whatsapp", "contact:whatsapp"],
};

export function publicFeatureProperties(input: unknown): Record<string, string | number | boolean> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  const props = input as Record<string, unknown>;
  const result: Record<string, string | number | boolean> = Object.fromEntries(Object.entries(props).filter((entry): entry is [string, string | number | boolean] => {
    const [key, value] = entry;
    return PUBLIC_KEYS.has(key) && (
      typeof value === "string" || typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value))
    );
  }));
  const tags = props.etiquetas_osm && typeof props.etiquetas_osm === "object" && !Array.isArray(props.etiquetas_osm)
    ? props.etiquetas_osm as Record<string, unknown> : {};
  for (const [key, aliases] of Object.entries(CONTACT_ALIASES)) {
    // Prefer curated top-level data to original import tags.
    const value = [props, tags].flatMap((source) => aliases.map((alias) => source[alias]))
      .find((value) => typeof value === "string" && value.trim());
    if (typeof value === "string") result[key] = value.trim();
  }
  return result;
}

/** A displayed value is not automatically a URL: only safe external schemes. */
export function publicContactHref(key: string, value: string): string | null {
  const text = value.trim();
  if (key === "telefono") {
    return /^\+?[\d\s().-]{5,40}$/.test(text) ? `tel:${text.replace(/[\s().-]/g, "")}` : null;
  }
  if (key === "correo") {
    return /^[A-Za-z0-9._+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(text) ? `mailto:${text}` : null;
  }
  if (key === "whatsapp" && /^\+?[\d\s().-]{7,24}$/.test(text)) {
    return `https://wa.me/${text.replace(/\D/g, "")}`;
  }
  if (!["sitio_web", "facebook", "instagram", "whatsapp", "fuente_url"].includes(key)) return null;
  try {
    const url = new URL(text.startsWith("www.") ? `https://${text}` : text);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password) return null;
    return url.toString();
  } catch { return null; }
}
