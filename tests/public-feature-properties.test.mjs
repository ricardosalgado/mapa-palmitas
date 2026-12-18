import test from "node:test";
import assert from "node:assert/strict";
import { publicFeatureProperties, publicContactHref } from "../src/lib/public-feature-properties.ts";
import { BASEMAPS, DEFAULT_BASEMAP_ID } from "../src/lib/catalog.ts";

test("public metadata preserves place contacts but excludes private authors and arbitrary tags", () => {
  const props = { via: "track", superficie: "gravel", osm_id: "way/123", carriles: 2, propuesta: true,
    telefono: "+57 300 000 0000", contacto: "private", direccion: "Dirección de ejemplo", aportado_por: "private", enriquecido_por: "private",
    etiquetas_osm: { phone: "private" }, future_contact: "private", modalidades: ["unknown"], referencia: { private: "private" }, ancho_m: NaN };
  assert.deepEqual(publicFeatureProperties(props), { via: "track", superficie: "gravel", osm_id: "way/123", carriles: 2, propuesta: true, telefono: "+57 300 000 0000", direccion: "Dirección de ejemplo" });
  assert.equal(props.telefono, "+57 300 000 0000"); // Source data is never mutated.
});

test("malformed property containers expose nothing", () => {
  for (const props of [null, undefined, [], "private"]) assert.deepEqual(publicFeatureProperties(props), {});
});

test("pilot default is offered, attributed and has no CARTO key-dependent option", () => {
  assert.equal(DEFAULT_BASEMAP_ID, "osm");
  assert.equal(BASEMAPS[0].id, DEFAULT_BASEMAP_ID);
  assert.deepEqual(BASEMAPS.map((b) => b.id), ["osm", "topo", "satelite"]);
  assert.ok(BASEMAPS.every((b) => b.tiles.every((url) => url.startsWith("https://") && !url.includes("cartocdn"))));
  assert.match(BASEMAPS[0].attribution, /openstreetmap.org\/copyright/);
});

test("explicit public OSM contacts are projected without exposing arbitrary nested data", () => {
  assert.deepEqual(publicFeatureProperties({ sitio_web: " https://example.org ", etiquetas_osm: {
    website: "https://example.net", "contact:phone": "+57 300 000 0000", "contact:instagram": "https://instagram.com/example",
    "addr:street": "Calle de ejemplo", "addr:housenumber": "10", note: "internal", secret: "hidden",
  } }), { sitio_web: "https://example.org", telefono: "+57 300 000 0000", direccion: "Calle de ejemplo", numero: "10", instagram: "https://instagram.com/example" });
});

test("contact links allow intended schemes only and never executable URLs", () => {
  assert.equal(publicContactHref("telefono", "+57 (300) 000-0000"), "tel:+573000000000");
  assert.equal(publicContactHref("correo", "hello@example.org"), "mailto:hello@example.org");
  assert.equal(publicContactHref("whatsapp", "+57 300 000 0000"), "https://wa.me/573000000000");
  assert.equal(publicContactHref("sitio_web", "www.example.org"), "https://www.example.org/");
  for (const value of ["javascript:alert(1)", "data:text/html,bad", "//example.org", "https://user:pass@example.org"]) {
    assert.equal(publicContactHref("sitio_web", value), null);
    assert.equal(publicContactHref("fuente_url", value), null);
  }
  assert.equal(publicContactHref("correo", "hello@example.org?bcc=someone@example.org"), null);
  assert.equal(publicContactHref("telefono", "123;postd=456"), null);
  assert.equal(publicContactHref("correo", "hello%0d%0a@example.org"), null);
});
