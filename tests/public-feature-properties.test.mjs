import test from "node:test";
import assert from "node:assert/strict";
import { publicFeatureProperties } from "../src/lib/public-feature-properties.ts";
import { BASEMAPS, DEFAULT_BASEMAP_ID } from "../src/lib/catalog.ts";

test("public metadata excludes contacts, authors, unknown imports and nested tags", () => {
  const props = { via: "track", superficie: "gravel", osm_id: "way/123", carriles: 2, propuesta: true,
    telefono: "private", contacto: "private", direccion: "private", aportado_por: "private", enriquecido_por: "private",
    etiquetas_osm: { phone: "private" }, future_contact: "private", modalidades: ["unknown"], referencia: { private: "private" }, ancho_m: NaN };
  assert.deepEqual(publicFeatureProperties(props), { via: "track", superficie: "gravel", osm_id: "way/123", carriles: 2, propuesta: true });
  assert.equal(props.telefono, "private"); // Source data is never mutated.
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
