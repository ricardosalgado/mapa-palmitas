export type DatabaseFailure = "configuration" | "tls_certificate" | "authentication" | "pooler_identity" | "network" | "permission" | "connection_limit" | "unknown";

// Never serialize error.message, stacks, connection options or URLs. Driver
// messages may contain usernames/hosts; only these fixed categories are public.
export function classifyDatabaseFailure(error: unknown): DatabaseFailure {
  const seen = new Set<unknown>();
  const queue: unknown[] = [error];
  while (queue.length && seen.size < 12) {
    const value = queue.shift();
    if (!value || typeof value !== "object" || seen.has(value)) continue;
    seen.add(value);
    const item = value as { code?: unknown; message?: unknown; cause?: unknown; errors?: unknown[] };
    const code = typeof item.code === "string" ? item.code : "";
    const message = typeof item.message === "string" ? item.message : "";
    if (code === "DB_TLS_CONFIGURATION") return "configuration";
    if (["SELF_SIGNED_CERT_IN_CHAIN", "DEPTH_ZERO_SELF_SIGNED_CERT", "UNABLE_TO_VERIFY_LEAF_SIGNATURE", "UNABLE_TO_GET_ISSUER_CERT_LOCALLY", "CERT_HAS_EXPIRED", "ERR_TLS_CERT_ALTNAME_INVALID"].includes(code)) return "tls_certificate";
    if (/tenant or user not found/i.test(message)) return "pooler_identity";
    if (["28P01", "28000"].includes(code)) return "authentication";
    if (code === "42501") return "permission";
    if (code === "53300") return "connection_limit";
    if (["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "ENETUNREACH", "EHOSTUNREACH"].includes(code) || /connection timeout|timeout exceeded when trying to connect/i.test(message)) return "network";
    queue.push(item.cause);
    if (Array.isArray(item.errors)) queue.push(...item.errors);
  }
  return "unknown";
}
