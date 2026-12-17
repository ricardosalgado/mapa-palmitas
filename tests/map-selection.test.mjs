import assert from "node:assert/strict";
import test from "node:test";
import { isSelectableMapLayer } from "../src/lib/map-selection.ts";

test("boundary and vereda reference overlays are never thematic targets", () => {
  for (const slug of ["limite-corregimiento", "veredas-oficiales"]) {
    for (const role of ["circle", "line", "fill", "outline", "label", "halo"]) {
      assert.equal(isSelectableMapLayer({ id: `${slug}:${role}` }), false);
    }
  }
});

test("real thematic points, lines and polygons remain selectable", () => {
  for (const id of ["gastronomia:circle", "red-vial-caminos:line", "naturaleza-paisaje:fill", "veredas-centros-poblados:circle", "new-theme:fill"]) {
    assert.equal(isSelectableMapLayer({ id }), true, id);
  }
});

test("decorations and unrelated style layers are not selectable", () => {
  for (const id of ["basemap", "hillshade", "highlight-line", "labels-top", "red-vial-caminos:line-casing", "gastronomia:halo", "miradores-paisajisticos:label", "theme:circle-extra"]) {
    assert.equal(isSelectableMapLayer({ id }), false, id);
  }
});

test("reference-only style produces no query targets; mixed style keeps thematic order", () => {
  const refs = ["limite-corregimiento:fill", "veredas-oficiales:circle"].map((id) => ({ id }));
  assert.deepEqual(refs.filter(isSelectableMapLayer), []);
  const point = { id: "gastronomia:circle" };
  const polygon = { id: "naturaleza-paisaje:fill" };
  assert.deepEqual([refs[0], point, refs[1], polygon].filter(isSelectableMapLayer), [point, polygon]);
});
