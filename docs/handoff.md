# Development handoff

## Next agent startup

1. Read the required documents in AGENTS.md and the current agent-context.md. Git is canonical; Drive is an immutable archive, not a second editable tree.
2. Inspect branch/status/history and compare apparent changes with deployed commit `632e634`. Preserve user changes. In this session use only its fixed Arena branch; never follow old release-branch/ZIP-import instructions.
3. Confirm the requested next milestone from product-backlog.md. Public launch and general desktop/Android acceptance are complete; editing is not enabled.
4. Use Node 22.x and `npm ci`. Available checks: `npm run test:policy`, `npm run typecheck`, `npm run lint`, `npm run build`, `git diff --check`. There is no `npm test` script. A dummy build URL validates compilation only; use disposable/mock data for tests, not production or reseeding staging.
5. Keep docs/evidence current, separate code review from explicit Production deployment, and obtain authorization before commit/push/merge. Never use admin bypass.

## Recommended next milestone

Operational hardening only: complete final-domain negative HTTP checks with empty test requests after reviewing denial paths; define private backup ownership/retention and rehearse recovery in a disposable database; add a repeatable release smoke checklist. Do not run the local-only test-public-api.mjs against production unchanged. No schema or runtime privilege expansion is needed for documentation cleanup.

Then review the contribution/grant design before implementation. Workshop invitations and single-use online grants are planned, not available today. See product-backlog.md for scope and acceptance criteria.

## Historical references

Recovery from the V1.2 ZIP and PRs #1–#3 are complete. Their prior instructions are superseded; use Git history/PR discussions for archaeology, not as today's runbook. drive-index.md is archive navigation. map-click-qa.md retains a regression procedure, not a current launch blocker. No Drive files were modified by this documentation cleanup.

## Community preparation artifacts

- [Facilitator guide and invitation copy](community-pilot.md).
- [Proposed community authorization design](community-access-design.md): owner decisions still needed before implementation.
- [Operational runbook](operations-runbook.md): reviewed payload-free final-domain smoke command and private recovery checklist, neither an installed monitor nor an executed restore.

## Next activation checkpoint

Local administrator authentication code is ready for controlled staging configuration; follow [private activation](administrator-access.md). Do not claim operational login until owner configures a staging Auth user/UID/publishable key privately and real Preview acceptance passes. Arena demo intentionally shows only the unconfigured state. Do not change SQL roles or enable intake in order to test login.
