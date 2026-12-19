# Operations runbook — community pilot

## Release smoke check

Reviewed denial paths: src/proxy.ts rejects non-allowlisted methods/routes; mutation handlers also deny before database work. The new script sends only empty requests with no authorization, cookies or payloads, refuses redirects and logs no response bodies. It gates negative requests behind healthy public SQL reads. It does not test every vulnerability or database grant.

Owner/operator with network access may run, from Node 22.x:

```bash
node scripts/check-public-release.mjs https://mapa-palmitas.vercel.app --confirm-production-denial-checks
```

Success prints only health, aggregate inventory counts and number of 403 checks. Save date, deployed SHA and summary in the release record. Failure exits nonzero with a generic message: inspect health/status privately, never paste response bodies containing private data. Stop if a forbidden method succeeds; do not retry it with real payloads. This script intentionally excludes trailing-slash redirect tests on production; the older script remains local-only.

The current agent environment permits outbound shell access only to selected package/GitHub hosts, not the Vercel app. Consequently the new final-domain negative check has **not** been executed here. Mock tests are not a substitute. Do not mark this gate done until an operator records the real output.

## Lightweight observation — proposed cadence

Assign an operator before relying on this procedure. During the first community session and after deployments: verify public health, page data, map attribution and usable contact links; review provider error/usage dashboards without exporting secrets. Subsequently agree a cadence proportionate to traffic. This document does not install an uptime service or promise continuous monitoring/SLA.

- Authentication/TLS failure: owner-private configuration review and redeploy; never disable certificate verification.
- Functional regression: compare to last verified release, including current credential validity; explicit rollback with correct Production environment.
- Suspected private data exposure: do not quote affected values publicly; inform owner privately, limit exposure and preserve minimal incident evidence with controlled access.
- Free quota risk: check capacity before campaigns, reduce nonessential traffic, ask owner before paid changes. No silent upgrade or public tile prefetch.

## Backup and restore readiness — owner decisions required

Proposed baseline: owner as operator (confirm), encrypted storage outside repo/public Drive, independent private copy, backup before approved data changes, retain last seven verified copies (confirm). Decide scheduled frequency from actual update cadence and acceptable loss; decide target restore time. These are proposals, not an active backup service.

A complete plan must cover schema, inventory, contributions once enabled, role/grant/RLS definitions, migrations and provider-specific settings (Auth/storage if adopted). Export secrets/settings through private owner-controlled mechanisms; never put them in a public artifact. The existing bootstrap snapshot covers only five initial inventory tables and has a staging source fixed in code. Do not use it as a production backup/export tool or rerun apply on the populated target.

### Restore drill checklist (separate authorized operation)

1. Owner identifies private backup, authorizes a disposable destination and verifies no cost/quota change. Never restore over production or staging.
2. Record PostgreSQL/tool compatibility, scope, backup timestamp and expected counts/relations without recording credentials or rows.
3. Use a reviewed export/restore procedure appropriate to Supabase managed roles and extensions; do not blindly replay a full cluster dump. Choose and test exact commands only after inspecting scope/access in that authorized operation.
4. Restore schema/data and least-privilege roles/RLS in disposable destination; validate relationships, sequences, inventory and private-field denial. Do not point public Production at this drill database.
5. Test app reads and scoped access against the disposable target; measure elapsed recovery time and gaps. Never send notification emails or contact real participants as a test.
6. Record pass/fail, operator and remediation; owner removes disposable resources after verification. Do not claim full disaster recovery if Auth/storage/configuration were out of scope.

No backup or restore drill was executed merely by adding this document. First online contribution release requires this gap to be explicitly resolved.
