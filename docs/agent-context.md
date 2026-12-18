# Agent Handoff — Mapa Palmitas

## Production provisioned; private data transfer pending — 2026-12-17

Owner confirms PR #2 merged (verified merge 0320c656a91721274bde83a7be46d96ec6476cf8) and supplies new prod ref tmwrangjwjoyreuevmfq. get_project confirms healthy PG17.12, same org, actual region us-west-2 (NOT staging us-east-2). Preflight public empty / reader absent. Applied initial versioned app schema through create_migration (list_migrations later confirmed version 20261218003843), then production-only reader/RLS SQL recorded in supabase/operations/20261217_production_viewer_permissions.sql. Catalog audit: eight tables RLS=true, anon/authenticated SELECT=false, reader SELECT on five + contributions(layer_id,estado) only, no INSERT/elevation/bypass, password unset. Eight target tables remain empty. Staging was queried only for counts: 14 layers, 699 features, 25 sources, 26 terms, 2209 assignments.

No production URI/password accessed; no transfer, Production deployment or public opening yet. Owner-local encrypted export/check/apply procedure added as scripts/bootstrap-production.mjs; see docs/production-bootstrap.md for exact private configuration and next steps (reader password, Vercel Sensitive Production URL/CA). TLS remains strict. 24 unit/policy tests pass; synthetic disposable PGlite rehearsal passed with DDL/FKs, exact-row hash checks, rollback, commit, sequence and occupied-target refusal. NOT actual remote-data/login/restore validation. Keep snapshot/key/URI outside Git/chat. Need user-local data operation because source/target credentials are private, not extra general permissions.

Owner screenshots show restrict updates plus Always allow bypasses (admin, Vercel, Arena) and status checks disabled. Recommend no restrict-updates bottleneck; require Quality checks + PR, protect deletion/force pushes, Vercel needs no bypass. No GitHub rules changed by agent and no admin bypass requested.


## Owner selects free launch and public place contacts — 2026-12-17

Owner explicitly chooses free option and asks to proceed to public launch; do not request the same launch approval again. Public place/service phones, addresses and web/social channels are intentional useful content, not a reason to duplicate/redact data. Serializer/UI now support canonical public contacts (including explicit known OSM tag projection) and safe links. Private proposal-author contacts, internal identities, arbitrary nested tags remain private. Source data unchanged, no blanket claim that public sourcing equals individual consent/legal certification. Future voluntary community contact publication is product direction, not an implemented consent/grant workflow.

Rechecked connectors: still only staging; no Production DB env. Immediate owner action is create mapa-palmitas-prod in same organization/us-east-2 on free plan ONLY, password generated/stored privately in dashboard (connector has no secret bootstrap input). Stop if quota/cost; no bypass. Then confirm name/ref only so provisioning/copy can continue without chat credentials. Separate DB is operational isolation, not a second app or redaction requirement. No new DB, secret, data or Production deploy performed at this point. See launch checklist.


## Launch preparation and responsive sheets — 2026-12-17

Owner reports main protection configured and asks to prepare public launch plus mobile panels. Implemented mobile single active bottom sheet (<1024px), snap handle, button alternatives, Escape/focus restoration, full-width map with reserved sheet space and ResizeObserver. Desktop retained. Browser regression with synthetic APIs and ALL external tiles/DEM/fonts blocked covers 360/390/412/768 portrait, 844 landscape and 1440 desktop; no real-device/DB E2E claimed. See scripts/test-responsive-ui.mjs and docs/public-launch-checklist.md.

Read-only connector inspection: only staging exists; Vercel has Preview-only DB URL/CA, protected SSO and assigned mapa-palmitas.vercel.app. No production secrets, resource creation, ACL/data edits or public opening performed. Need owner decision on separate production plan/cost, private backup/restore and curated data copy authorization. Do not convert staging or expose its Preview publicly. PR #1 was merged previously; this follow-up needs a new PR on the same session branch.


## Owner editorial approval and main integration authorization — 2026-12-17

Owner approves current editorial text and explicitly authorizes integrating the advanced pilot into main. Approval is editorial, not legal/field certification or an exhaustive privacy audit. Earlier pending-owner-text-approval notes are superseded. Production launch, production DB/backup decisions and full browser/mobile QA remain separate gates. README/CHANGELOG/CONTRIBUTING now provide the visitor-facing navigation; historical handoff entries below are retained as history, not current deployment claims. PR #1 will preserve commits via merge; no direct main development or branch switch. Git autodeploy remains disabled.


## Owner-confirmed working Preview and pilot follow-up — 2026-12-17

Owner confirms e4759c6 Preview health OK and desktop visualization working after official CA configuration. No independent browser E2E claimed. The Android Chrome screenshot shows panels overwhelming the map: logged as a future map-first draggable/collapsible sheet iteration in `product-backlog.md`, NOT fixed in this pass.

CARTO key-watermark basemaps are paused in the active catalog; OSM standard is initial, with existing topo/satellite alternatives. No thematic styles/geometries changed. A read-only metadata inventory found phone fields and nested OSM tags; public serialization now allowlists scalar cartographic metadata and excludes unreviewed contacts/authors/nested/unknown properties. No stored data changed. Descriptions/source text still need editorial review.

See `product-backlog.md` for QA criteria, OSM tile-policy constraints and public release gates. Main/production remain untouched; explicit Preview only.

## Confirmed TLS failure — 2026-12-17

Owner reports health reason tls_certificate. Added server-only DATABASE_CA_CERT support with strict validation and full peer/hostname verification; URL SSL parameters are removed before pg parsing to preserve the custom CA. Insecure modes/file paths are rejected. 12 tests/checks passed; build is compilation only. Awaiting official project database CA from owner (public .crt/.pem only, never credentials/private keys) before Preview env configuration and explicit new deployment. Not yet deployed; not a confirmed DB fix. Older immutable deployment URLs do not update. See deployment handoff.

## Preview connection failure — 2026-12-17

Preview c240fa8 built successfully, but owner confirms health false/data 500. Reader password and Preview secret setup are owner-confirmed; real DB connection is failing, not validated. Added credential-safe health failure categories to distinguish TLS/auth/pooler/network without exposing driver errors. No secret values read, TLS checks disabled, DB data changed, or seed/backfill run. CARTO key watermark is a separate reported issue deferred by owner. Automatic Git deployments are disabled in vercel.json after the earlier canceled production-target build; deploy explicitly to Preview. See deployment handoff for evidence and diagnostic status.

## Public viewer continuation — 2026-12-17

Owner approved anonymous reading and administrator-authorized updates only, in one application. Public API mutation handlers now fail closed (403), the proxy allows only explicit GET/HEAD paths, contribution listing is private, editing controls are hidden, and public requests no longer run initialization/seed/backfill. No online admin unlock or invitation redemption exists yet. See `public-viewer-deployment.md` for verification and next steps.

Vercel project `mapa-palmitas` is now linked to the correct GitHub repository; no deployments/secrets exist yet. With explicit owner authorization, the staging role `palmitas_viewer` was created without a password and excess grants to anon/authenticated on the eight app tables were revoked. ACL verification passed; no data/table/RLS changes, seed or backfill occurred. Reader login/query tests remain pending private password setup: the connector cannot SET ROLE to this reader, and no impersonation grants were added. Applied SQL is in `supabase/operations/20261217_public_viewer_permissions.sql`. See the latest status in `public-viewer-deployment.md` for manual steps. Git credentials/branch restrictions remain as below.

## Current continuation — 2026-12-17 (supersedes historical branch/tool status below)

- Working branch: `arena/0e09f24b-mapa-palmitas`, fixed by the Arena session. Git and GitHub CLI are authenticated here. Do not create/switch to `release/v1.2`.
- Remote inspection found only `main` at `2a535de`; no version branch, tags, releases or PRs. The reviewed Drive snapshot was restored in commit `0fd0fb3`, without changing GeoJSON data.
- The click fix excludes boundary/vereda reference overlays from thematic hit tests and shares the policy with the hover cursor. Empty clicks retain the existing selection-clear-only path. No DB or style edits were needed for this fix.
- See [`map-click-qa.md`](map-click-qa.md) for static callback evidence, checks and **manual browser QA pending**. The actual hit/UUID and La Suiza jump were not reproduced in a browser here.
- No staging mutation or deployment was performed. Historical pending-fix and branch/publication statements below describe the transferred snapshot.

**Snapshot date:** 2026-12-16  
**Audience:** coding agents and maintainers  
**Owner communication:** Spanish by default; repository agent guidance is English.

## Repository and working copy

- Public repository: `ricardosalgado/mapa-palmitas` (`https://github.com/ricardosalgado/mapa-palmitas`).
- The current development branch was renamed locally to `release/v1.2` at the owner's request. Its base commit is still `main` at `2a535de`; the V1.1 implementation and documentation that were previously uncommitted have been preserved in the same working tree.
- No V1.1/V1.2 changes have been committed or pushed. Arena's GitHub connector is unsupported in this workspace, the `gh` CLI is not installed, and a non-mutating `git push --dry-run` could not authenticate (`could not read Username`). The remote `main` is the only branch currently visible; do not claim `release/v1.2` exists remotely.
- Keep `main` unchanged. If credentials are later configured, push `release/v1.2` and open a review/PR rather than pushing directly to `main`.

## Stack and runtime

- Next.js 16 / React 19 / TypeScript; MapLibre GL JS on the client.
- Drizzle ORM with `node-postgres`; PostgreSQL is required at runtime.
- Spatial data is GeoJSON in PostgreSQL JSONB, not PostGIS geometry.
- `DATABASE_URL` is required when importing the DB module. The local sandbox had no PostgreSQL server listening. The previous successful build used a placeholder URL only to satisfy build-time configuration; it did **not** connect to a database.

## Current implementation

- Added controlled taxonomies in `src/lib/taxonomy.ts`, relational tables in `src/db/schema.ts` and idempotent DDL in `src/db/migrate.ts`.
- Added `taxonomy_terms` and `feature_taxonomies`; API responses flatten assignments into GeoJSON arrays for `vocaciones`, `productos`, `modalidades`, and `funciones_red`.
- Filter semantics: OR within a taxonomy group, AND across groups. Taxonomy filtering itself does not create features or geometries.
- Backfill is additive to protect curated relations. Imports can retire stale automatic assignments without deleting curated/community/moderated ones.
- Corrections carry `feature_id` and moderation updates the existing row. Point corrections can change location; line/polygon corrections preserve their geometry in the current form.
- V1.2 render fixes: the boundary outline now omits `line-dasharray` rather than setting it to `undefined`; `MapLibre GL JS 6` receives a Next.js-bundled worker URL via `setWorkerUrl()` before map construction; source/style creation is idempotent and can restore missing style layers after a partial add failure; visibility is set on newly added layers and synchronized on toggles.
- Planning instruments are currently a documentary/editorial catalog. POT 80/2026 and historical POT 48/2014 are distinguished; POMCA approved-version references and adjustment process are separate; adopted tourism policy and new formulation are separate. This catalog does not yet link instruments/projects to spatial entities.
- The source landscape is consolidated in `docs/source-catalog-and-research.md`, including scope, formats, licence caveats, integration status and research gaps. It was written from the existing source/catalog/research records without repeating broad web searches. Read it before new source discovery.
- Database workflow: `src/db/migrate.ts` is runtime `CREATE TABLE/INDEX IF NOT EXISTS`; it does not alter existing columns. `src/db/taxonomies.ts` ensures terms and runs an additive backfill. `ensureSeeded()` loads the full initial catalog only when `layers` is empty; otherwise it backfills and returns. Future structural changes to existing databases need a reviewed, versioned SQL migration; Drizzle Kit push is not the current schema-deployment workflow.

## Explicitly unresolved architecture work

1. **Cross-layer deduplication:** `features.layer_id` remains a required primary layer, and `source_key` is unique only within a layer. One real site may still be stored/drawn twice if imported to separate layers. A future migration needs shared layer memberships (or equivalent views), stable source identities, idempotent migration, and MapLibre deduplication by canonical feature ID.
2. **Planning relations:** instruments, versions, initiatives, sources, and typed spatial links are not normalized in the database. Do not invent pins for non-spatial programs or state legal restrictions from unverified overlays.
3. **Route geometry editing:** only Point location correction is interactive; route and area shapes are preserved but not editable in the current form.
4. **Database/E2E validation:** DDL, seed/backfill, filters, imports, and moderation still need tests against real PostgreSQL and a browser/API test environment.

## Verification recorded for iteration 1.1

- `npm run typecheck`: passed.
- `npm run lint`: passed with one pre-existing font warning in `src/app/layout.tsx:30`.
- `npm run build`: passed with a placeholder build-time `DATABASE_URL`; no DB connection was tested.
- `git diff --check`: passed.
- Directed checks covered conservative taxonomy inference, unknown-term rejection, and historical/adopted/in-formulation catalog statuses.
- The actual Supabase PostgreSQL 17 staging database accepted migration `20261216173649_init_palmitas_v11_schema`; verified all eight expected tables. The owner subsequently confirmed local runtime startup and HTTP 200 for `/api/layers`, `/api/features`, `/api/contributions`, `/api/stats`, and `/api/sources`; those rows were seeded/backfilled. This validates their local setup, not a browser E2E run in this workspace.

## V1.2 render verification

- Source changes are on local branch `release/v1.2` and are not committed/pushed.
- `npm run typecheck`: passed.
- `npm run lint`: passed with the one pre-existing custom-font warning in `src/app/layout.tsx:30`; no warning remains in `map-view.tsx`.
- `npm run build` using a non-routable placeholder `DATABASE_URL`: passed with Next.js 16.4.6 / Turbopack. This validates compilation, not DB connectivity.
- Next emitted hashed MapLibre worker assets under `.next/static/media/`; private production and development servers both returned `200 application/javascript` for their worker bundles. The development page itself returned HTTP 200. No real browser was available in this workspace.
- After the documentation audit, `npm run typecheck` passed and `npm run lint` passed with the one pre-existing font warning in `src/app/layout.tsx:30`; `git diff --check` passed after the final edits. The preceding V1.2 build and worker HTTP checks remain as recorded above; the audit changed documentation and a DDL comment, not runtime behavior.
- No browser E2E was available in this workspace. The owner reports a local browser issue: clicking apparently empty space inside the corregimiento auto-focuses/zooms to a point near the La Suiza boundary. Expected behavior is to clear any active selection without moving the camera or changing boundaries, veredas or colors. This fix is pending; see `docs/handoff-v1.2-github.md`. Worker-console and point/line/polygon-toggle QA also remain to be confirmed.
- The owner confirmed the staging DB was seeded/backfilled locally and the main API endpoints return HTTP 200. Do not re-seed or mutate staging just to test the rendering fix.

## Drive organization

The Drive parent is `MAPA-PALMITAS`. Use this structure for ongoing work:

- `00-START-HERE/`: navigation, current agent context, and the GitHub Code handoff prompt.
- `01-PILOTO/`: original pilot snapshot; preserve as baseline/reference.
- `02-ITERATIONS/V1.1/mapa-palmitas/`: extracted source snapshot for iteration 1.1.
- `02-ITERATIONS/V1.2/`: `mapa-palmitas-v1.2-dev-2026-12-16.zip`, refreshed development source snapshot (includes the audited README/docs); not a final release. The persistent context and paste-ready prompt are indexed under `00-START-HERE/`.
- `03-RELEASES/V1.1/`: immutable ZIP and proposal for iteration 1.1.

GitHub should be the editable source of truth once write access is available; Drive is the versioned handoff/archive. Do not edit both copies independently.

## Database provisioning and preview status (updated 2026-12-16)

- **Local:** configure a reachable PostgreSQL database in `.env.local` as `DATABASE_URL`, run `npm install`, `npm run dev`, then open `http://localhost:3000`. Without a reachable database the map APIs fail even if Next.js compiles.
- **Supabase:** the owner confirmed that the existing `mapa-palmitas` project is for development/staging (`ref: zxteiygwyzbywxurnmbz`, region `us-east-2`, PostgreSQL 17.12, status `ACTIVE_HEALTHY`). Migration `20261216173649_init_palmitas_v11_schema` was applied through the Supabase connector, matching `src/db/migrate.ts`; the checked-in mirror is `supabase/migrations/20261216173649_init_palmitas_v11_schema.sql`. The owner then reports that their local app connection created the tables and completed initial seed/backfill, and that the main API endpoints return HTTP 200. Do not re-seed or mutate this staging database just to test the render fix.
- The database password / full connection URI is not available in this workspace. Do not request or paste credentials in chat. Retrieve the URI from the owner's Supabase dashboard and store it only in `.env.local` (local) or a Vercel environment-variable store (server). This workspace cannot independently repeat the live connection/API test without that secret.
- **Vercel:** the connected Vercel account/team returned no projects or deployments. Branch `release/v1.2` is still local and unpushed, so first publish it through an authorized GitHub path; then link the repository to Vercel and configure a reachable database URL in Preview before deploying. Production deployment needs an approved production DB and explicit owner approval.
- Supabase is optional; any secure PostgreSQL provider works. Never commit secrets or expose `DATABASE_URL` to browser code.

## GitHub chat migration handoff (2026-12-16)

- This chat's `github` connector returned `unsupported`; no GitHub write has been performed. The local `origin` points to `https://github.com/ricardosalgado/mapa-palmitas.git`. `git ls-remote --heads origin main release/v1.2` showed only `main` at `2a535de5ff1a1ef1f8b19849c63312f5785533df`; `release/v1.2` was not remote at audit time.
- Local branch is `release/v1.2`, HEAD `2a535de`, with the V1.1 architecture/taxonomy implementation and V1.2 renderer fixes plus documentation edits **uncommitted and unpushed**. Therefore GitHub `main` is not synchronized with this working tree. Do not tell the new agent to assume the V1.2 code is already on GitHub.
- The Drive development ZIP under `02-ITERATIONS/V1.2` is the transfer snapshot of the local tree; it is not a commit, a release or a substitute for reviewing current GitHub history. In the new Code chat, first inspect the repository/remote and this ZIP, then create or reuse a clean version branch `release/v1.2`, import/reconcile the snapshot without overwriting newer remote work, run checks, and commit/push only to that branch after owner authorization. Keep `main` unchanged and open a PR/review if supported.
- The ready-to-paste prompt is `docs/handoff-v1.2-github.md`; it names the source snapshot, evidence, pending click behavior and acceptance checks. The canonical source notes are `docs/source-catalog-and-research.md`.
- No Vercel project/deployment was registered at the prior check. A Preview deployment depends on a published branch, linked project and a secret staging `DATABASE_URL`. The staging database already has its schema/data; do not re-seed it for UI debugging.
