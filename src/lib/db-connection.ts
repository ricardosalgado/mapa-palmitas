import { X509Certificate } from "node:crypto";

function invalidTlsConfiguration(): never {
  const error = new Error("Invalid database TLS configuration");
  Object.assign(error, { code: "DB_TLS_CONFIGURATION" });
  throw error;
}

/** Server-only pool configuration. Never log the returned connection string. */
export function databaseConnectionOptions(connectionString: string, caCertificate?: string) {
  let url: URL;
  try {
    url = new URL(connectionString);
  } catch {
    return invalidTlsConfiguration();
  }
  if (!["postgres:", "postgresql:"].includes(url.protocol)) return invalidTlsConfiguration();
  const mode = url.searchParams.get("sslmode");
  if (mode && !["require", "verify-ca", "verify-full"].includes(mode)) return invalidTlsConfiguration();
  if (url.searchParams.has("ssl") && url.searchParams.get("ssl") !== "true") return invalidTlsConfiguration();
  // Local file paths cannot be used as a hosted CA/client-key distribution mechanism.
  if (["sslrootcert", "sslcert", "sslkey"].some((key) => url.searchParams.has(key))) return invalidTlsConfiguration();

  let ca: string | undefined;
  if (caCertificate !== undefined) {
    ca = caCertificate.replace(/\\n/g, "\n").trim();
    const certificates = ca.match(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g);
    if (!certificates?.length || ca.includes("PRIVATE KEY")) return invalidTlsConfiguration();
    try {
      for (const certificate of certificates) {
        if (!new X509Certificate(certificate).ca) return invalidTlsConfiguration();
      }
    } catch {
      return invalidTlsConfiguration();
    }
    if (ca.replace(/-----BEGIN CERTIFICATE-----[\s\S]*?-----END CERTIFICATE-----/g, "").trim()) return invalidTlsConfiguration();
  }

  // pg parses URL SSL parameters after the ssl object and would overwrite its CA.
  // Remove those parameters and enforce full certificate + hostname validation.
  url.searchParams.delete("sslmode");
  url.searchParams.delete("ssl");
  return {
    connectionString: url.toString(),
    ssl: { rejectUnauthorized: true as const, ...(ca ? { ca } : {}) },
  };
}
