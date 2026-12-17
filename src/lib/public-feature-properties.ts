// Explicit cartographic metadata only. Contacts, private moderation/author fields,
// arbitrary nested OSM tags and unknown future import fields are not public API.
const PUBLIC_KEYS = new Set([
  "ancho_m", "carriles", "cuerpo_agua", "elevacion_m", "limite", "lugar",
  "metodo_vereda", "natural", "nivel_admin", "ocio", "oficina", "osm_id",
  "propuesta", "referencia", "religion", "servicio", "superficie", "tipo_pista",
  "turismo", "uso_suelo", "vereda_referencial", "via",
]);

export function publicFeatureProperties(input: unknown): Record<string, string | number | boolean> {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  return Object.fromEntries(Object.entries(input).filter(([key, value]) =>
    PUBLIC_KEYS.has(key) && (
      typeof value === "string" || typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value))
    ),
  ));
}
