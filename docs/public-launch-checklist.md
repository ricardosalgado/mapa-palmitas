# Public launch and operational checklist

## Completed evidence

- [x] One Vercel application; isolated staging and Production databases on the selected free option.
- [x] Initial schema and least-privilege reader/RLS applied; five inventory tables transferred privately, counts and ordered comparisons matched.
- [x] Production Sensitive URL/CA configured privately; strict TLS retained; credential rotation confirmed by owner.
- [x] Approved SHA 632e634 deployed explicitly, READY/PROMOTED, Node 22.x.
- [x] Anonymous domain reads: health OK, 699 features, 14 layers, 25 sources; page loads without the earlier Error 500.
- [x] Owner confirms desktop-browser and Android operation. This is general acceptance, not an item-by-item recorded QA matrix.
- [x] Editing remains closed; local denial/policy tests previously passed. Public place contacts retained; private submitter contacts excluded.

See agent-context.md for exact deployment identifiers. Completion does not certify legal accuracy, every free-text record, field safety or full disaster recovery.

## Operational follow-up (not a repeat launch/bootstrap)

- [ ] Final-domain negative HTTP tests: new check-public-release.mjs is reviewed and mock-tested; requires exact domain and explicit confirmation. Actual production run remains pending; see operations-runbook.md.
- [ ] Name backup operator, private storage, frequency/retention; obtain approval and perform a disposable restore drill. Inventory export is not a complete infrastructure backup.
- [ ] Establish lightweight health/error/usage review and response procedure within free limits.
- [ ] Record optional detailed device/version, orientation/keyboard and selection regression evidence on future UI releases.
- [ ] Owner decides code licence and release/tag policy. Do not create a tag automatically from documentation edits.

## Each subsequent release

Run policy/typecheck/lint/build/diff checks; review PR; explicitly deploy approved SHA with correct environment; verify health/public reads/contacts/write denial; record device QA proportional to changes and rollback candidate. Do not open editing until separately reviewed scoped authorization is implemented.
