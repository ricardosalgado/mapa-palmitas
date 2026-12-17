import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { EDITING_ENABLED, isPublicApiRead, denyEditing } from "../src/lib/access-policy.ts";

test("public reads only; private, unknown and write routes fail closed", () => {
  assert.equal(EDITING_ENABLED, false);
  for (const path of ["health", "layers", "features", "features/1", "stats", "sources", "research"]) {
    for (const method of ["GET", "HEAD"]) assert.equal(isPublicApiRead(method, `/api/${path}`), true);
    for (const method of ["POST", "PUT", "PATCH", "DELETE", "OPTIONS"]) assert.equal(isPublicApiRead(method, `/api/${path}`), false);
  }
  for (const path of ["contributions", "contributions/1", "admin/sync", "import", "future-route", "features/1/edit", "features/-1"]) {
    assert.equal(isPublicApiRead("GET", `/api/${path}`), false);
  }
});

test("editing denial is uncached and unconditional", async () => {
  const response = denyEditing();
  assert.equal(response.status, 403);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.match((await response.json()).error, /habilitación/);
});

function routeFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => entry.isDirectory() ? routeFiles(join(dir, entry.name)) : entry.name === "route.ts" ? [join(dir, entry.name)] : []);
}

test("all mutation handlers deny before any other work, no API imports runtime seed", () => {
  let count = 0;
  for (const path of routeFiles("src/app/api")) {
    const code = readFileSync(path, "utf8");
    assert.doesNotMatch(code, /ensureSeeded|ensureSchema|runSeed|@\/db\/seed/, path);
    for (const match of code.matchAll(/export async function (POST|PUT|PATCH|DELETE)\([^\n]+\) \{\n([^]*?)(?=\n})/g)) {
      assert.match(match[2], /^  const denied = denyEditing\(\);\n  if \(denied\) return denied;/, path);
      count++;
    }
  }
  assert.equal(count, 10);
});
