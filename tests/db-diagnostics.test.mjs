import assert from "node:assert/strict";
import test from "node:test";
import { classifyDatabaseFailure } from "../src/lib/db-diagnostics.ts";

test("driver failures return fixed categories only", () => {
  for (const [code, reason] of [["SELF_SIGNED_CERT_IN_CHAIN", "tls_certificate"], ["ERR_TLS_CERT_ALTNAME_INVALID", "tls_certificate"], ["28P01", "authentication"], ["42501", "permission"], ["53300", "connection_limit"], ["ENOTFOUND", "network"], ["ETIMEDOUT", "network"]]) {
    assert.equal(classifyDatabaseFailure({ code, message: "sensitive URI must never escape" }), reason);
  }
  assert.equal(classifyDatabaseFailure({ message: "Tenant or user not found" }), "pooler_identity");
});

test("nested/aggregate/cyclic errors are bounded and secrets are never returned", () => {
  assert.equal(classifyDatabaseFailure({ cause: { code: "28P01" } }), "authentication");
  assert.equal(classifyDatabaseFailure(new AggregateError([{ code: "ECONNREFUSED" }])), "network");
  const error = { message: "postgresql://secret:password@private.invalid/db" };
  error.cause = error;
  assert.equal(classifyDatabaseFailure(error), "unknown");
  for (const error of [null, undefined, "secret", new Error("private value")]) assert.equal(classifyDatabaseFailure(error), "unknown");
});
