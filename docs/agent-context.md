# Agent context — current operational handoff

## Start here

Production is public at https://mapa-palmitas.vercel.app. The owner has confirmed desktop-browser and Android acceptance after the successful deployment. This supersedes earlier recovery, empty-production, missing-password and pending-mobile-launch notes. Do not repeat ZIP recovery, initial provisioning, seed/backfill or initial transfer.

Read README.md, AGENTS.md, this file, source-catalog-and-research.md and arquitectura-relacional-ejes.md before research or edits. See handoff.md for startup steps, public-viewer-deployment.md for operations and product-backlog.md for continuation.

## Current field release (supersedes previous baseline below)

PR #4 merged normally after CI 50546421120 success; merge SHA b39aad6453657a23f26482eb8a69b1091c0a4cdd. Production dpl_D33TELNht5tVof53E7H8WXBtPNsE READY/PROMOTED, public domain healthy with 699 features/14 layers after deployment. Main CI 50546505323 passed too. Participar is deployed, opening owner-authorized email/WhatsApp externally, no in-app intake or editing. Mock browser QA passed six viewport sizes including contact panel/link targets; actual external app launch/delivery on Android remains owner field verification. No schema, DB data, ACL or secret changes. Documentation-only follow-up may make main newer than the deployed code SHA; no runtime change is implied.

## Deployed baseline and evidence

- Integrated PRs #1–#3. Approved deployed code: `632e63485345b97b4880bf84f203b9ba704d2e8d`.
- Production deployment `dpl_3AYj9cCf3yicq7U6NYwdvLwpVeXF`: READY/PROMOTED, Node 22.x, Vercel Hobby. Git autodeploy disabled; deploying remains an explicit operation.
- Anonymous domain checks: `/api/health` returned `{"ok":true}`; `/api/stats` returned 14 layers, 699 features and 25 sources; page loaded 699 objects without Error 500. This proves runtime connection/read, not the identity of the runtime SQL user by itself.
- Owner confirms general desktop and Android acceptance. No device model/version or itemized keyboard/orientation evidence was recorded; do not invent it or reopen overall acceptance as if untested.
- Previous validation: 24 policy/unit tests, typecheck, lint (known font warning), build, synthetic six-size responsive/contact QA and local HTTP denial checks passed. They were not rerun merely to write this handoff. Final-domain mutation-denial checks remain pending.
- Initial inventory counts match staging: layers 14, features 699, sources 25, taxonomy_terms 26, feature_taxonomies 2209. Ordered row comparisons also matched. Contributions, activities and import_batches were empty. Not a full infrastructure recovery test.

## Environments and data safety

One application; two isolated databases, not two editorial versions:

| Purpose | Supabase ref | Region |
|---|---|---|
| Development/staging, protected Preview | zxteiygwyzbywxurnmbz | us-east-2 |
| Public Production | tmwrangjwjoyreuevmfq | us-west-2 |

Same Vercel project `mapa-palmitas` (`prj_OmRdctvsVAdooxBg8z0Afj4CQGJN`). DATABASE_URL and DATABASE_CA_CERT are server-only Sensitive variables, separately scoped to Preview/Production. Owner privately configured and rotated the production reader credential; never recover it from conversation history or decrypt variables for verification. TLS certificate and hostname verification remain mandatory.

Production initial schema version remotely recorded as `20261218003843`, corresponding to checked-in initial DDL. Reader/RLS operations SQL is already applied: do not replay role creation. Eight tables have RLS; reader has no writes, reads five inventory tables and only layer_id/estado from contributions. anon/authenticated have no table SELECT. The existing runtime health/read checks do not independently audit every deployed grant.

Never mutate staging for UI debugging. No new schema changes without demonstrated need, versioned SQL, disposable tests, approval, backup and rollback. Initial encrypted transfer is complete; production-bootstrap.md is a one-time reference, not the next action. Backup ownership, retention and full restore drill remain to be operationalized.

## Product and architecture invariants

- Editing is unconditionally closed even to admins. No environment switch, shared password or public contributions endpoint may open it. Authenticated, scoped, expiring/revocable grants require a separate reviewed implementation.
- Public place/service phones, addresses and safe web/social links are intended content. Private submitter contacts, internal identities and arbitrary nested tags are excluded. Operational DB isolation is not contact censorship.
- Preserve MapLibre bundled worker, omitted inapplicable line-dasharray, idempotent sources/layers, visibility synchronization, and non-selectable reference boundaries. Do not mask symptoms by hiding/changing data or styles.
- GeoJSON JSONB, not PostGIS. Required primary layer; cross-layer canonical deduplication is not implemented. Taxonomy OR within groups / AND across groups; preserve curated assignments.
- Planning instruments remain documentary, not implemented legal spatial relations. Routes do not prove access/safety; vereda references are points, not official polygons.

## Repository/session caveat

This Arena session is fixed to `arena/0e09f24b-mapa-palmitas`. Never switch/create/rename branches here. Git metadata in restored sessions may still show base `2a535de` and many apparent changes already integrated in main. Compare files to the deployed/remote commit before staging anything. Do not hard reset, recommit the whole restored tree, or treat historical `release/v1.2` as the active branch. Main is protected per owner; no bypass. New documentation changes are not on GitHub until explicitly published and confirmed.

## Community readiness follow-up

Added community-pilot.md (Spanish facilitated session and observation template), community-access-design.md (proposed invitation architecture, not implemented), operations-runbook.md (release checks/observation/recovery proposals). New payload-free scripts/check-public-release.mjs requires explicit production confirmation and exact allowed origin; final-domain execution remains pending due to sandbox outbound restrictions. 28 unit/policy tests, typecheck, lint and build (dummy build-time DB, compilation only) passed after npm ci; known font warning retained. No DB changes, write enablement or Production deployment.

## Community channel and initial governance

Ricardo Salgado is the initial administrator and facilitator. Community requests belong in the Vercel map, not GitHub issues/PRs. The Participar panel opens owner-approved email/WhatsApp links; no in-app message storage or direct editing is implemented. Meetings are occasional field conversations, without fixed date/place. Repository management is by Ricardo with agent assistance, not an open-maintainer recruitment workflow. Keep public copy concise; external forks are independent and licence terms still need an owner decision. Contact details were explicitly supplied for this purpose; do not confuse these public administrator channels with private submitter contacts. New panel/copy are local changes until explicitly integrated/deployed.

## Public facade and next-phase foundation

README is now a concise public purpose/milestones page, with technical setup moved to development.md. Participar is explicitly marked prepared/not deployed, avoiding instructions to click an unavailable Production button. Added community-request.ts bounded intake contract and three tests; not wired to any endpoint and grants no write permission. 32 unit/policy tests, typecheck and lint passed (known font warning). Online intake/auth/storage/migrations are NOT enabled.

## Field-interaction release validation

Current branch metadata reconciled non-destructively with origin/main 632e634 using mixed reset; apparent restored changes reduced to actual follow-up files. No branch switch or hard reset. New Participar panel and contact links pass mocked browser QA at 360/390/412/768 portrait, 844 landscape and 1440 desktop with external tiles/fonts/DEM blocked. The local 15-case HTTP denial suite and trailing-slash denial pass. 32 unit/policy tests, typecheck, lint (known font warning), compilation-only build pass. Local test server stopped. These results do not establish final-domain deployment or test external mail/WhatsApp delivery. No remote DB mutation or permission change.

## Información redesign — local follow-up

Owner confirms actual Android test of deployed contact entry. New local UI groups Participar/Datos/Investigación behind one Información trigger and accessible tabs. Tab changes preserve sheet height and camera, support arrows/Home/End and retain last section; Escape restores trigger focus. Mobile toolbar compacted to one row; no new overlay or modal backdrop. Six-size mocked browser QA (with research/source mocks), tab focus/selection, unchanged map rectangle/camera and local write denials pass; 32 policy tests/typecheck/build pass, lint known font warning only. No DB/style/geometry changes. Pending publication of this redesign; do not conflate with already deployed Participar.

## Persistent human-review preview

Owner requires proactive working preview after visual changes and asks that it remain running for human review (previous test server was stopped too early). Added scripts/preview-local.mjs: port 3000 exposes current built UI with synthetic API responses, fixed internal Next renderer on 3101, no real DB or production forwarding, all writes denied. Visible PREVIEW · DATOS DEMO badge. Real browser checks at 390 and 1440 with no API mocking confirm three information tabs, research content and owner contact links load without React errors; external tiles blocked only in automated browser QA. Review process intentionally left running; do not stop at end of turn. No Vercel deployment or DB changes in this follow-up.

## Información published; next implementation slice

PR #6 merged normally after CI 50551242902 passed; main CI 50551336753 passed. Deployed exact SHA 4352d6b4f0bf4f508d8d87d158c8781b55ff77ae to Production dpl_BPfTvLtEYTCJq4UQq9mpUnjK5UBq READY/PROMOTED. Post-deploy public health OK and page 699 features/14 layers. This supersedes previous pending-publication notes for Información. Arena demo preview intentionally kept alive for review.

Next local slice: community-grant-policy.ts with five unit tests (37 total passing), typecheck/lint passed with known font warning. Pure trusted-record pre-check only; no authentication, token processing, SQL, concurrent consumption or routes. Not part of the deployed SHA. No DB, Auth config, runtime permissions or secrets changed. Follow-up review must not describe this as online intake enabled.

## Form revision — local, not deployed

Owner replaces personal administrator mail/WhatsApp links with Name, Email, Mobile/WhatsApp, Contribution and Coordinates. Only Name and Contribution required. Implemented memory-only draft in Participar, explicit no-send/no-storage notice, bounded shared validation and optional lat/lon text or map-click coordinate capture. Map coordinates converted between lat/lon display and lon/lat GeoJSON; no geolocation, DB or inventory changes. Draft survives tab switching/closing, but not reload. Existing generic community-request prototype is not the public form schema. Real intake blocked pending verified administrator session/private storage/abuse controls and recovery readiness. Do not claim spam prevention from hiding contact links; historical Git copies cannot be erased by UI edits.

40 unit/policy tests, typecheck/lint (known font warning), build and six mocked browser sizes passed, including empty optional fields, map selection and stable information tabs. Preview rebuilt/restarted with new form and left alive for human review. No publication in this revision.

Additional verification: actual local demo proxy (not API-mocked) tested at 390/1440 for valid Name+Contribution with empty contacts, map coordinate capture, draft preserved across tabs and zero non-GET requests. The standard negative suite initially failed its 308 expectation against the demo proxy (proxy correctly rejects with 403 directly); rerunning unchanged assertions against fixed internal Next renderer port 3101 passed 15 cases plus 308→403. This is local evidence, not deployed-domain mutation QA. Local review server intentionally remains running.

## Administrator authentication implementation — local only

Added official @supabase/ssr and @supabase/supabase-js plus server-only (exact versions in lockfile). /administracion uses provider getUser verification and server-configured UUID membership, not email/user metadata; login/logout Server Actions, HttpOnly/Secure-production/SameSite=Lax cookies scoped to /administracion, refresh only on administration routes. API allowlist and all editing denials remain unchanged. No auth self-signup endpoint, private-data queries or moderation enabled. Missing config fails closed to setup notice. Arena demo explicitly blanks Auth env so it cannot accidentally expose configured real authentication. Owner-private staging setup required; see administrator-access.md. No credentials or real Auth configuration read/written; no successful real login/refresh/revocation test yet. 43 unit/policy tests and typecheck/lint/build passed, known font warning only. Form UI still memory-only; no send/storage.

Admin visual review: actual demo proxy tested at 390/1440 on /administracion, setup notice visible, no login fields/actions offered without config, response no-store, no horizontal overflow or browser errors; back-to-map and draft form accessible. Six mocked responsive form/map-pick tests rerun successfully. Preview left active. Provider success, real logout/refresh and revocation remain untested until owner-private staging setup.
