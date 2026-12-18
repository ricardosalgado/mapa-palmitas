# Public viewer and deployment handoff — 2026-12-17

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


## Owner-confirmed recovery and pilot follow-up — 2026-12-17

Official Supabase Root 2021 CA was supplied by the owner from the dashboard, parsed/verified and configured as Sensitive DATABASE_CA_CERT for Preview/current branch only. Fingerprint SHA256: 80:70:25:AD:50:D4:ED:21:9D:2C:9C:7D:29:9C:00:4F:82:4E:B0:0C:F7:F6:5A:FE:F6:07:D0:7B:72:E6:CA:FA; valid through 2031-04-26. No private key or database secret was read. Explicit deployment dpl_J5PmNG5nNyccwiQy6H9QE5JPYVzg from e4759c6 reached READY. Owner now confirms health OK and desktop map working; agent API/browser E2E remains blocked by preview protection, not performed.

Current follow-up pauses CARTO key-watermark basemaps and selects OSM standard initially, with copyright link and existing topo/satellite alternatives. Read-only DB inventory found telephone/nested imported fields; public GeoJSON now uses a scalar cartographic allowlist and omits unreviewed author/contact/address/nested/unknown attributes. Taxonomies, geometry, source attribution and style-driving road fields are preserved. No data/schema/role changes. Free-text editorial review is still pending.

Android panel-overload is recorded for a later responsive mobile-sheet iteration, NOT solved by this pass. See `product-backlog.md` for acceptance and launch gates. Latest checks: 15 tests, typecheck, lint (known warning), build (dummy compilation-only URL) and diff check passed. No production deployment/merge approved.

## Confirmed TLS failure / CA support — 2026-12-17

Owner reports diagnostic health `{"ok":false,"reason":"tls_certificate"}`. This confirms certificate verification failure, not a password/permission failure; the exact certificate-chain/hostname/expiry subcause is not yet captured. Do not claim the database is fixed. The old immutable c240fa8 deployment will not pick up newer code or configuration.

`src/lib/db-connection.ts` now accepts the official database CA PEM in server-only `DATABASE_CA_CERT`. It always enforces `rejectUnauthorized: true` (including hostname verification), rejects insecure SSL modes, validates CA PEM structure and CA basic constraints, and strips URL `sslmode`/`ssl` parameters before passing explicit SSL configuration to pg. Otherwise pg's URL parser overwrites the custom CA. Local SSL certificate/key file paths are rejected; client private keys are not part of this deployment. Without a custom CA it uses system trust with full verification. No TLS bypass or secret-value inspection is used.

Next owner action: download the database **CA certificate** from the project's Supabase Database Settings / SSL configuration (the dashboard may also link it under Connect). Obtain it from the authenticated official project dashboard, not a certificate scraped from an unverified failing connection. Owner may attach the public .crt/.pem certificate for the agent to inspect and configure as a Preview-only `DATABASE_CA_CERT`; never attach a private key, password, .env file or connection URI. If no certificate download appears, ask for a screenshot without secrets rather than guessing a CA or weakening verification. Do not toggle SSL enforcement/reset credentials for this step.

Pending: receive the official CA, inspect issuer/fingerprint/validity, configure Preview environment and explicitly deploy the updated branch. Then retry health and data APIs using the NEW deployment URL. CA support is implemented but has not yet been deployed or tested against Supabase. CARTO remains deferred.

Checks: 12 tests passed (includes pg Client configuration parsing without opening a socket), typecheck passed, lint passed with the pre-existing font warning, build passed with dummy build-only URL, diff check passed. No database data/schema/role changes.

## Preview failure and safe diagnostics — 2026-12-17

The owner set the reader password and stored Sensitive DATABASE_URL variables for Preview, both generic and branch-specific. Vercel metadata confirms both scopes (values were not decrypted). The branch-specific variable takes precedence; two scopes alone are not evidence of a bad connection string. The secret-edit form's placeholder is not proof of the stored value.

Preview `dpl_3hYEWWCGeqBKdsMV52ka2e27roAr` at commit c240fa8 reached READY, but the owner reported `/api/health` → `{"ok":false}`, data APIs 500 and no layers. DB connectivity is therefore NOT validated. CARTO displays API KEY REQUIRED; other basemaps reportedly work. Leave that separate provider issue for a later iteration as requested; do not modify geometry/styles to fix it.

`/api/health` now uses a direct read-only `select 1` and returns only fixed failure categories, HTTP 503 and no-store on failure. No driver messages, URLs, credentials or stack traces are serialized. Categories distinguish TLS certificates, authentication, pooler identity, network, permissions, connection limits and configuration. No TLS verification bypass, secret retrieval, DB mutation or password reset was introduced. The exact production cause remains pending the diagnostic response from the protected preview.

Vercel project metadata still reports preview authentication enabled. The owner's browser may reuse its existing Vercel session; absence of a login prompt does not prove public access. Check in an incognito window if needed; do not disable protection for diagnosis.

A prior Git push triggered an unexpected production-target build, which was canceled before readiness (dpl_13VKYL5GWkNKKDMdvJW5EPd47Gg9). `vercel.json` now disables Git-triggered automatic deployments; use explicit controlled Preview deployments until rollout is reviewed. This does not change public API write protections.

Checks for the diagnostic change: 9 unit/static tests passed; typecheck passed; lint passed with the known layout font warning; build passed with a dummy build-only URL (not DB validation); diff check passed.

## Latest provisioning status — 2026-12-17

The owner confirmed GitHub connection; Vercel `get_project` verifies the link to `ricardosalgado/mapa-palmitas`, production branch `main`, and no deployments. The current application code remains on the Arena branch; do not deploy the old main code.

After explicit owner authorization, the staging reader role was created WITHOUT a password and excess API-role grants were revoked. The exact applied transaction is recorded in `supabase/operations/20261217_public_viewer_permissions.sql` (not an automatic migration). No table structures, RLS, geometries, rows, seed or backfill changed.

Catalog verification confirms `palmitas_viewer` has SELECT on the five map/catalog/taxonomy tables, column-only SELECT on contributions.layer_id/estado, no mutation privileges on the eight app tables, no SELECT on private contribution columns or maintenance tables, and no CREATE in public. It has no elevated role attributes, a 10-connection limit, default read-only transactions and a 10s statement timeout. There are no remaining anon/authenticated grants on those eight tables, no table-level PUBLIC grants, and no public-schema SECURITY DEFINER functions executable by the reader.

An attempted transaction using `SET LOCAL ROLE palmitas_viewer` was rejected by PostgreSQL because the connector's DB identity may not assume that role. No membership or impersonation privileges were added to work around this. **These are catalog/ACL checks, not a successful reader login or application integration test.** The owner must set the reader password privately before the real connection test/deployment.

Immediate owner task: set a unique strong password for **palmitas_viewer**, not reset the project's administrator password. Use the dashboard role-password control if available, or a trusted local psql session with `\password palmitas_viewer`. If the dashboard lacks a password control, ask which OS/client the owner has and guide that secure route. Do not request a credential in chat or save a SQL snippet containing one. Then place the reader's pooled TLS connection URI in Vercel as Sensitive DATABASE_URL for Preview only. No secrets or deployments have been created by the agent.

The provisioning template and earlier verification below are historical context; the new role/revocations are now applied. Reader credential setup/login, live API/browser QA and any public production launch remain pending.

## Product decision

One application and codebase: anonymous public reading, editing closed by default. Future updates require explicit administrator authorization (e.g. an in-person workshop or a single-use, temporary invitation). There is no second public/admin edition to keep synchronized. Preview/Production are deployment environments, not separate product versions.

Current implementation does NOT yet issue or redeem invitations and offers no online administrator unlock. This is deliberate: neither a public environment flag, a shared password nor an obscure URL may bypass authorization. Future grants need hashed high-entropy tokens, expiry, atomic one-time redemption, narrow capabilities, revocation, audit, secure cookies, CSRF and abuse protection. An expiring signed token alone does not enforce single use.

## Implemented protection

- `src/proxy.ts` allows only GET/HEAD on explicitly public API paths; all other API paths/methods return uncached 403. Unknown future APIs default to denied.
- `denyEditing()` unconditionally blocks every existing mutation handler before parsing or DB work, as defense in depth. Contribution listing is blocked too.
- Public UI hides creation, correction, removal, moderation, import and sync controls. Hiding is not the security boundary.
- Request handlers no longer import/call `ensureSeeded()`: reads never initialize schema, seed or backfill. The seed module remains available for a future explicitly authorized offline maintenance workflow, not HTTP startup.
- Statistics return empty maintenance-log arrays rather than expose actor identities. Feature detail no longer returns the raw DB row; inactive-layer features are not available through detail/search.
- Runtime pool is bounded (3 connections per instance, 10-second idle/connect timeouts). This is not a global connection limit; monitor Supabase pooler and Vercel usage.
- Public data is still downloadable. Read-only access is not confidentiality or scrape prevention. Review dataset/property privacy before broad community promotion; arbitrary legacy JSONB attributes and authored descriptions must not contain private contacts/secrets. RLS alone does not secure a server connecting as database owner.

## Vercel resources / blocker

Created project `mapa-palmitas`, ID `prj_OmRdctvsVAdooxBg8z0Afj4CQGJN`, in the owner's existing team. Next.js preset; no secrets or deployments created. Git linking was rejected because Vercel's GitHub integration is not installed. Project was then created without Git linkage. Do not create a duplicate project.

Owner action:

1. Open Vercel project `mapa-palmitas` → Settings → Git → Connect Git Repository.
2. Install/authorize Vercel for **only** `ricardosalgado/mapa-palmitas` when GitHub requests access. Connect that repository to this existing project; do not use a new import wizard that creates another project.
3. Keep initial preview deployment protection enabled. Do not deploy old `main`: current code is on `arena/0e09f24b-mapa-palmitas`. PR #1 must not be merged automatically.
4. Node is pinned to 22.x in package.json; a lockfile is now tracked. Build: `npm run build`; install: `npm ci`; project root: repository root; output: Next.js default.
5. Add a real server-only `DATABASE_URL` through Vercel Settings → Environment Variables, **Sensitive**, **Preview only** initially (optionally scope to the current branch). Do not paste it in chat, Git, logs or Drive. Never use a dummy URL for a hosted preview.
6. Once Git/secret configuration is complete, the agent can deploy the exact branch as a preview, check logs/health/API and report the resulting URL. The owner then runs map-click, worker, toggles, mobile and visual QA.

The desired `mapa-palmitas.vercel.app` address is not reserved or verified by the project name. No public launch has occurred. Check the actual assigned domain and deployment protection before sharing. A protected Vercel preview may require reviewer login; the eventual public map will not require community login.

## Supabase connection and least privilege

The existing `mapa-palmitas` Supabase project is development/staging. DB and pooler health were checked (healthy); no data, roles, schema, seed or backfill were changed in this continuation. Do not silently designate staging as public production. A stable public launch needs an explicitly approved database/backup plan; the initial protected preview can read existing staging.

Use Supabase Connect → pooler **Transaction** mode for serverless; use the exact host, database and port shown by the dashboard, not a guessed hostname. With a custom DB role, the pooler username is generally `ROLE.PROJECT_REF`; verify with the pooler documentation/configuration. This app uses node-postgres without named prepared statements. Keep TLS enabled with certificate verification (configure the trusted Supabase CA if required); do not fix connection errors with `rejectUnauthorized: false`.

The preferred runtime credential is a dedicated non-owner, non-superuser, non-BYPASSRLS reader. The following is a review template for the DB owner, **not executed**, and is not a schema migration or automatic seed:

```sql
-- Run only after owner approval and checking existing grants/RLS.
CREATE ROLE palmitas_viewer LOGIN NOINHERIT;
GRANT CONNECT ON DATABASE postgres TO palmitas_viewer;
GRANT USAGE ON SCHEMA public TO palmitas_viewer;
GRANT SELECT ON public.layers, public.features, public.sources,
  public.taxonomy_terms, public.feature_taxonomies TO palmitas_viewer;
-- Existing public layer/stats queries use only contribution status counts.
GRANT SELECT (layer_id, estado) ON public.contributions TO palmitas_viewer;
ALTER ROLE palmitas_viewer SET default_transaction_read_only = on;
ALTER ROLE palmitas_viewer SET statement_timeout = '10s';
```

Set the role password privately using a trusted local PostgreSQL client (`\password palmitas_viewer` in psql), not a committed SQL literal or chat. A passwordless new role cannot authenticate via password until configured. Keep the generated password in a password manager and transfer the assembled/URL-encoded URI straight into Vercel Sensitive storage. If the owner cannot use that client, agree a secure dashboard workflow before proceeding; never request the password in chat.

Before deployment, inspect inherited PUBLIC privileges and existing RLS policies; explicit grants do not remove inherited privileges and RLS may deny reads to a new role. Do not grant BYPASSRLS to solve that. Verify SELECT/count queries with the reader, ensure INSERT/UPDATE/DELETE/CREATE fail, and verify private contribution fields/maintenance tables cannot be selected. Role provisioning and catalog checks are now complete (see latest status above); authenticated reader query tests remain pending. Read-only default transaction mode alone is not a replacement for privilege restrictions.

No Supabase publishable/anon/service-role API key is needed for this server-side PostgreSQL connection. Never add a service-role key to client code. No agent skills are required to deploy; none were installed.

## Verification

- `npm run test:policy`: 7 unit/static-policy tests passed. Node 22 emits a module-type warning; no browser E2E implied.
- `npm run typecheck`: passed.
- `npm run lint`: passed, one pre-existing font warning in layout.tsx:30.
- `npm run build`: passed with a non-routable build-only DATABASE_URL. No DB connectivity validated.
- `node scripts/test-public-api.mjs`: local production server with dummy DB URL; 15 denied requests returned 403; trailing-slash POST redirected 308 then 403 with method preserved. Root shell returned 200. No reads against staging and no DB writes performed. Local test server was stopped.
- `git diff --check`: passed.
- Lockfile audit reports 4 moderate vulnerabilities; no forced upgrades performed. Review before broad production rollout.

Remaining: reader password/login validation, Preview secret setup, real hosted deployment and API integration, manual browser QA, dataset privacy review, production DB/backup decision and explicit public-launch approval.
