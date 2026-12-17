// Reference overlays remain visible, but are not thematic selection targets.
const REFERENCE_LAYERS = new Set(["limite-corregimiento", "veredas-oficiales"]);

export function isSelectableMapLayer(layer: { id: string }): boolean {
  const separator = layer.id.indexOf(":");
  if (separator <= 0) return false;
  const slug = layer.id.slice(0, separator);
  const role = layer.id.slice(separator + 1);
  return !REFERENCE_LAYERS.has(slug) && ["circle", "line", "fill"].includes(role);
}
