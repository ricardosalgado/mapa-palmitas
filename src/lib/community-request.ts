// Proposed intake contract only: no endpoint, persistence or authorization.
// A valid payload does NOT establish permission to submit or publish it.
export type CommunityRequest = {
  kind: "correction" | "place" | "collaboration";
  place: string;
  message: string;
  source?: string;
  featureId?: number;
};

export type CommunityRequestResult =
  | { ok: true; value: CommunityRequest }
  | { ok: false; reason: "invalid_request" };

export function validateCommunityRequest(input: unknown): CommunityRequestResult {
  const invalid = { ok: false, reason: "invalid_request" } as const;
  if (!input || typeof input !== "object" || Array.isArray(input)) return invalid;
  const value = input as Record<string, unknown>;
  // Reject unexpected fields rather than silently accepting contacts, grants or status.
  const allowed = new Set(["kind", "place", "message", "source", "featureId"]);
  if (Object.keys(value).some(key => !allowed.has(key))) return invalid;
  if (typeof value.kind !== "string" || !["correction", "place", "collaboration"].includes(value.kind)) return invalid;
  function text(item: unknown, min: number, max: number): item is string {
    return typeof item === "string" && item.trim().length >= min && item.length <= max &&
      !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(item);
  }
  if (!text(value.place, 1, 160) || !text(value.message, 10, 2000)) return invalid;
  if (value.source !== undefined && !text(value.source, 1, 500)) return invalid;
  if (value.featureId !== undefined && (!Number.isSafeInteger(value.featureId) || Number(value.featureId) <= 0)) return invalid;
  if (value.kind === "correction" && value.featureId === undefined) return invalid;
  if (value.kind !== "correction" && value.featureId !== undefined) return invalid;
  return { ok: true, value: {
    kind: value.kind as CommunityRequest["kind"], place: value.place.trim(), message: value.message.trim(),
    ...(value.source !== undefined ? { source: (value.source as string).trim() } : {}),
    ...(value.featureId !== undefined ? { featureId: value.featureId as number } : {}),
  } };
}
