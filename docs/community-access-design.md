# Community contribution access — design proposal

Status: proposed, not implemented or an approved schema migration. Public reading stays anonymous. This design does not reopen any API route.

## Recommended product direction

Begin with facilitated workshops and invitations rather than open registration. Administrators/moderators authenticate through an established maintained identity provider; evaluate existing Supabase Auth capabilities and free quotas before selecting it. Avoid building password authentication. A workshop invitation is not an administrator credential.

For participants compare two modes before implementation:

- Workshop grant: limited time window and limited number of proposals, scoped to permitted actions/layers.
- Online single-use invitation: one proposal submission, short expiry, revocable, with no ability to publish or moderate.

The owner must decide whether participant identity is necessary or possession of a narrowly scoped invitation suffices. Invitations alone establish possession, not verified identity. Never require public contact information merely to participate.

## Authorization model

| Actor | Allowed | Never implied |
|---|---|---|
| Anonymous reader | Existing curated public reads | Proposal listing, writes, private contacts |
| Valid participant grant | Submit proposal within explicit scope/quota | Publish, read other proposals, change grants |
| Authenticated moderator | Review permitted proposals, approve/reject with reason | Unscoped administrative access |
| Administrator | Issue/revoke scoped grants; assign moderator access | Circumvent audit/validation |

Authorize on the server for every action. Deny missing, expired, revoked, exhausted or out-of-scope grants. Keep the existing public reader role read-only; any new write role must be separately reviewed and limited. No general postgres/service-role runtime fallback.

## Proposed lifecycle

1. Authenticated administrator issues a grant with expiry, scope, quota and revocation capability. Use an established library for cryptographically random opaque invitation tokens; never custom cryptography. Store only a token verifier, not reusable plaintext tokens; exclude tokens from logs/analytics/referrers. Specify link-to-session exchange and leakage controls in the implementation review.
2. Participant sees publication purpose, optional public place contacts versus optional private follow-up contact, and clear indication that submission is a proposal.
3. Validate size, allowed fields, geometry, taxonomy, source attribution and safe links. Apply bounded rate limits using an appropriate shared store; serverless in-memory counters are insufficient.
4. In one transaction validate current grant and atomically consume usage while inserting a pending proposal. Concurrent single-use attempts must yield at most one accepted submission. Define idempotent retries without consuming a second use or storing duplicate proposals.
5. Moderator reviews before any inventory update. Corrections reference the existing canonical target; preserve geometry for unsupported editing types. Publication and audit happen atomically with a documented rollback path.
6. Revoke grants when needed; enforce expiry on every request, not only at login. Define retention/deletion of private submitter contacts separately from public place metadata.

## Required security/engineering decisions

- Provider and session handling, secure cookies, CSRF/origin validation for cookie-authorized writes, safe redirects and session revocation.
- Granular ACL/RLS and non-escalation tests; review both API and database boundaries.
- No tokens or personal contacts in URLs, browser persistence, public responses or error logs. If invitations arrive by URL, use a reviewed exchange with immediate URL cleanup and no third-party requests before cleanup; do not assume fragment handling alone solves leakage.
- Bounded payload/rate/quota controls, abuse reporting and moderator capacity, within free provider limits. Stop for approval if capacity requires payment.
- Audit event fields and retention, private contact access, and incident/recovery runbook. No claim of formal legal compliance by design document alone.

## Acceptance tests before opening any write route

Anonymous/missing token, forged/invalid token, expired/revoked token, wrong scope, exhausted quota and privilege escalation all fail closed. Test parallel single-use submissions and retry idempotency; invalid proposals must not consume a grant. Participant cannot list private proposals or publish. Moderator authentication and scope are checked independently. CSRF tests, injection-safe queries, size/rate limits, private-field serialization and safe contact links are covered. Test on disposable PostgreSQL plus staging only with explicit authorization, never production mutation QA.

## Delivery slices

1. Owner decision record for participant identity, workshop scope/duration, publication expectations, private-contact retention and moderator.
2. Provider/session integration and administrator-only grant management with no public submission opening.
3. Pending submission path and atomic grant consumption, disposable DB concurrency/rollback tests.
4. Moderation workflow, audit/retention, restricted staging pilot and community usability check.
5. Explicitly authorized release after security/recovery review. Keep production write denial until all relevant layers are reviewed together; do not temporarily allow all POST routes.

## Implementation started — bounded intake contract

`src/lib/community-request.ts` defines and validates correction/place/collaboration payloads with bounded strings, explicit fields and correction target IDs. No contacts are accepted in this initial contract; this does not ban public place contacts, which remain supported in published inventory. Contact intake/consent must be added explicitly with the later form. Free text still needs moderation and safe rendering; validation is not a privacy guarantee. No endpoint imports this module yet: no storage, session, grant authorization or write capability is enabled. Unit tests cover invalid fields, limits and correction targets.

Owner confirmed Ricardo as sole initial administrator/facilitator. Current outreach is occasional field contact with follow-up from Participar in the Vercel map; repository is public project documentation and development history, not community intake. Next implementation slice is administrator identity/session design and restricted staging tests, followed by pending intake persistence; it needs reviewed SQL and recovery readiness before any production write change.

## Grant policy implementation slice (not a deployed capability)

`community-grant-policy.ts` evaluates trusted server-loaded state only: active/not-revoked, finite start/end window, remaining integer quota, explicit layer and proposal-kind scopes. Five tests cover expired/future/malformed/revoked/exhausted/out-of-scope records and deny moderation/publication. It neither authenticates nor consumes grants; a positive pre-check is not authorization to insert outside an atomic transaction. No endpoint imports it. Concurrent single-use and idempotency guarantees remain unimplemented and untested against PostgreSQL.

Recommended next integration: established Supabase Auth for administrator session verification, with self-signup disabled for administration and server-managed administrator membership keyed by verified subject ID, not email equality or user-editable metadata. Confirm free provider configuration/quotas and recovery before enabling. Never request credentials in chat, trust a user-supplied session/grant record, or assign initial admin based solely on possession of the published contact email. No Auth project configuration has been changed by this design.

## Revised public form — current owner requirements

Current public intake design supersedes the earlier kind/place-focused prototype: only Name and Contribution are required; Email, Mobile/WhatsApp and Coordinates are optional, including blank submissions of every optional field. Form implementation uses community-form.ts for bounded field validation and latitude/longitude text parsing to GeoJSON longitude/latitude. Existing community-request.ts is an unused earlier targeted-request prototype, not the public form contract.

The review UI is a memory-only draft with no endpoint, request transmission or storage. All API writes remain denied. Map click capture is not an inventory mutation and does not require geolocation permission; it is not GPS precision. User contact belongs in a private submission record and must not be copied to public feature contacts. Name collection does not itself grant permission to publish that person's identity.

Before real intake: verified administrator session and server-managed membership, private pending-submission storage with reviewed ACL/RLS, rate/quota controls in shared storage, bounded body/schema validation, abuse mitigation and moderation. If an anonymous open form is desired instead of invitations, explicitly review that product/security choice; a name field does not identify or authorize a sender. Only name/contribution are form-field requirements; session/grant/anti-abuse checks are separate controls, not extra required contact fields. Do not silently add mandatory email/phone/coordinates or falsely promise spam prevention.
