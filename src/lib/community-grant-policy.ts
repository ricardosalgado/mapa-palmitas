// Domain policy for the next phase, NOT an authentication/session verifier.
// Only a server adapter may load this state from trusted storage after verifying
// a credential with an established library. Never accept a client-supplied row.
// Not wired to routes: public editing remains unconditionally closed.
export type ProposalKind = "place" | "correction" | "collaboration";
export type GrantDecision = { allowed: true } | { allowed: false };

/** Pure pre-check; consuming usage + inserting a proposal must be one DB transaction. */
export function evaluateProposalGrant(
  record: unknown,
  request: { kind: ProposalKind; layerId: number },
  nowMs: number,
): GrantDecision {
  const deny = { allowed: false } as const;
  if (!record || typeof record !== "object" || Array.isArray(record) || !Number.isFinite(nowMs)) return deny;
  if (!request || !["place", "correction", "collaboration"].includes(request.kind) ||
      !Number.isSafeInteger(request.layerId) || request.layerId <= 0) return deny;
  const grant = record as Record<string, unknown>;
  // Explicit not-revoked state, finite lifecycle, bounded positive usage quota.
  if (grant.revokedAt !== null || grant.status !== "active") return deny;
  if (typeof grant.startsAtMs !== "number" || !Number.isFinite(grant.startsAtMs) ||
      typeof grant.expiresAtMs !== "number" || !Number.isFinite(grant.expiresAtMs) ||
      grant.expiresAtMs <= grant.startsAtMs || nowMs < grant.startsAtMs || nowMs >= grant.expiresAtMs) return deny;
  if (!Number.isSafeInteger(grant.maxUses) || Number(grant.maxUses) <= 0 ||
      !Number.isSafeInteger(grant.usedUses) || Number(grant.usedUses) < 0 ||
      Number(grant.usedUses) >= Number(grant.maxUses)) return deny;
  if (!Array.isArray(grant.kinds) || !grant.kinds.length ||
      !grant.kinds.every(kind => ["place", "correction", "collaboration"].includes(kind)) ||
      !grant.kinds.includes(request.kind)) return deny;
  if (!Array.isArray(grant.layerIds) || !grant.layerIds.length ||
      !grant.layerIds.every(id => Number.isSafeInteger(id) && id > 0) ||
      !grant.layerIds.includes(request.layerId)) return deny;
  // A proposal grant never authorizes inventory publication or moderation.
  return { allowed: true };
}
