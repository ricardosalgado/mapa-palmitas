# Public viewer — operational deployment handoff

## Current state

Public URL: https://mapa-palmitas.vercel.app. Successful deployment, database checks and owner desktop/Android acceptance are recorded in [agent-context.md](agent-context.md). No new launch approval, initial data load or reader creation is needed.

## Routine deployment

1. Review changes in a PR; main is protected. No bypass or direct main development.
2. Run policy tests, typecheck, lint, build and diff checks. Use staging only for explicitly authorized integration reads, mocks/disposable databases for mutation tests.
3. Preview uses staging; keep its access protection. Production uses its own reader URL and official CA, both server-only Sensitive variables. Never promote a staging-configured build as a production shortcut.
4. Git autodeploy is disabled. Deploy the exact approved integrated SHA explicitly to target Production in the existing mapa-palmitas project, using current environment variables. Do not create another app/project.
5. Wait for READY/PROMOTED, verify domain assignment, anonymous health OK, layers/features/sources/stats, contacts and map. Check desktop/Android for UI changes. Record SHA, deployment ID, evidence and untested scope.

## Failure handling

- Health reports fixed categories only; never log raw URLs, credentials or database errors. Authentication failures require owner-private reader/URL correction and a new deployment. Never request a password in chat.
- Preserve full TLS verification; never disable it to fix authentication/certificate failures.
- Code regression: use a previously verified Production deployment with the correct environment. Credential rotation can invalidate old deployments; rollback alone may not restore service.
- Data incident: stop and obtain an approved recovery plan. Never restore over staging, truncate production or rerun initial bootstrap. A selective encrypted inventory snapshot is not a complete Supabase backup.

## Access and costs

One application, free infrastructure within provider limits; no paid capacity authorized. Anonymous Production reads, protected Preview, unconditional write denial (including admin). Maintain source attribution and OSM tile policy; no bulk/offline tile QA. Health monitoring, consumption reviews and recovery ownership need an explicit operator and cadence; no SLA or automated full backup is claimed.

See [operational checklist](public-launch-checklist.md), [one-time bootstrap reference](production-bootstrap.md), and [development plan](product-backlog.md).
