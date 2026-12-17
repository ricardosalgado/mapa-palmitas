import assert from "node:assert/strict";
import test from "node:test";
import { rootCertificates } from "node:tls";
import { createRequire } from "node:module";
import { databaseConnectionOptions } from "../src/lib/db-connection.ts";
import { classifyDatabaseFailure } from "../src/lib/db-diagnostics.ts";
const require = createRequire(import.meta.url);
const { Client } = require("pg");
const uri = "postgresql://reader:dummy%40password@pooler.example.invalid:6543/postgres?sslmode=verify-full&application_name=map-test";
const ca = rootCertificates[0]; // Public system CA, not a real Supabase connection.

test("CA survives pg URL parsing, verification and encoded credentials are preserved", () => {
  const options = databaseConnectionOptions(uri, ca);
  const client = new Client(options); // No socket opened.
  assert.equal(client.connectionParameters.ssl.rejectUnauthorized, true);
  assert.equal(client.connectionParameters.ssl.ca, ca.trim());
  assert.equal(client.connectionParameters.password, "dummy@password");
  assert.equal(client.connectionParameters.host, "pooler.example.invalid");
  assert.equal(client.connectionParameters.application_name, "map-test");
  assert.equal(new URL(options.connectionString).searchParams.has("sslmode"), false);
});

test("system trust remains strict without a custom CA; PEM escaped newlines accepted", () => {
  assert.deepEqual(databaseConnectionOptions(uri).ssl, { rejectUnauthorized: true });
  assert.equal(databaseConnectionOptions(uri, ca.replace(/\n/g, "\\n")).ssl.ca, ca.trim());
});

test("insecure modes, invalid URLs/PEM and file paths fail without echoing input", () => {
  const invalid = [
    [uri.replace("verify-full", "disable"), ca],
    [uri.replace("verify-full", "no-verify"), ca],
    [uri + "&ssl=false", ca],
    [uri + "&sslrootcert=/local/cert", ca],
    [uri + "&sslkey=/local/private-key", ca],
    ["not-a-url-with-private-value", ca],
    [uri, "private-invalid-certificate"],
    [uri, ca + "\n-----BEGIN PRIVATE KEY-----"],
    [uri, ""],
  ];
  for (const args of invalid) {
    assert.throws(() => databaseConnectionOptions(...args), (error) => {
      assert.equal(error.message, "Invalid database TLS configuration");
      assert.equal(classifyDatabaseFailure(error), "configuration");
      return true;
    });
  }
});
