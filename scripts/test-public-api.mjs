// Run against a LOCAL test server with a dummy DB URL, never against production.
import assert from "node:assert/strict";
const origin = "http://127.0.0.1:3000";
const cases = [
  ["POST", "/api/features"], ["PATCH", "/api/features/1"], ["DELETE", "/api/features/1"],
  ["POST", "/api/layers"], ["POST", "/api/sources"], ["POST", "/api/import"],
  ["POST", "/api/admin/sync"], ["GET", "/api/contributions"], ["HEAD", "/api/contributions"],
  ["POST", "/api/contributions"], ["PATCH", "/api/contributions/1"], ["DELETE", "/api/contributions/1"],
  ["GET", "/api/future-route"], ["OPTIONS", "/api/features"], ["POST", "/api/features?override=1"],
];
for (const [method, path] of cases) {
  const response = await fetch(origin + path, { method });
  assert.equal(response.status, 403, `${method} ${path}`);
  console.log(`${method} ${path}: 403`);
}
const redirect = await fetch(`${origin}/api/features/`, { method: "POST", redirect: "manual" });
assert.equal(redirect.status, 308);
const target = new URL(redirect.headers.get("location"), origin);
assert.equal(target.pathname, "/api/features");
assert.equal((await fetch(target, { method: "POST" })).status, 403);
console.log("Trailing slash: 308 → 403 (method preserved)");
assert.equal((await fetch(origin)).status, 200);
console.log("GET /: 200 (shell only; no DB validation)");
