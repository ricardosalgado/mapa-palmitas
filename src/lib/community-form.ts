// Shared validation contract for the proposed intake. No persistence or permissions.
export type CommunityDraft = { name: string; email: string; phone: string; contribution: string; coordinates: string };
export const EMPTY_COMMUNITY_DRAFT: CommunityDraft = { name: "", email: "", phone: "", contribution: "", coordinates: "" };
export type CoordinateResult = { ok: true; point: [number, number] | null } | { ok: false };

// Display/input is latitude, longitude; GeoJSON/MapLibre uses longitude, latitude.
export function parseCommunityCoordinates(text: string): CoordinateResult {
  if (!text.trim()) return { ok: true, point: null };
  const match = /^\s*([+-]?\d+(?:\.\d+)?)\s*,\s*([+-]?\d+(?:\.\d+)?)\s*$/.exec(text);
  if (!match) return { ok: false };
  const lat = Number(match[1]), lon = Number(match[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) return { ok: false };
  return { ok: true, point: [lon, lat] };
}
export function formatCommunityCoordinates([lon, lat]: [number, number]): string {
  return `${lat.toFixed(6)}, ${lon.toFixed(6)}`;
}
export function validateCommunityForm(input: unknown):
  | { ok: true; value: { name: string; email: string | null; phone: string | null; contribution: string; point: [number, number] | null } }
  | { ok: false; errors: Partial<Record<keyof CommunityDraft, string>> } {
  const errors: Partial<Record<keyof CommunityDraft, string>> = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return { ok: false, errors: { contribution: "Revisa los campos del aporte." } };
  const row = input as Record<string, unknown>;
  if (Object.keys(row).some(key => !Object.hasOwn(EMPTY_COMMUNITY_DRAFT, key))) return { ok: false, errors: { contribution: "El formulario contiene campos no permitidos." } };
  const clean = {} as CommunityDraft;
  const limits = { name: 120, email: 254, phone: 40, contribution: 4000, coordinates: 100 };
  for (const key of Object.keys(limits) as (keyof CommunityDraft)[]) {
    const value = row[key] === undefined ? "" : row[key];
    if (typeof value !== "string" || value.length > limits[key] || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value)) {
      errors[key] = "Revisa el formato o la longitud de este campo.";
      clean[key] = "";
    } else clean[key] = value.trim();
  }
  if (!clean.name && !errors.name) errors.name = "Escribe tu nombre.";
  if (!clean.contribution && !errors.contribution) errors.contribution = "Escribe tu aporte.";
  if (clean.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email)) errors.email = "Escribe un correo válido o deja el campo vacío.";
  const coordinates = parseCommunityCoordinates(clean.coordinates);
  if (!coordinates.ok) errors.coordinates = "Usa latitud, longitud; por ejemplo: 6.326500, -75.694200.";
  if (Object.keys(errors).length || !coordinates.ok) return { ok: false, errors };
  return { ok: true, value: { name: clean.name, contribution: clean.contribution, email: clean.email || null, phone: clean.phone || null, point: coordinates.point } };
}
