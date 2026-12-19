# MAPA-PALMITAS Drive Index / Índice de Drive

**Updated:** 2026-12-16
**Drive parent:** [MAPA-PALMITAS](https://drive.google.com/drive/folders/11pY0Prk9v4OurnAZzDiGYSdCpAQeUvhY)

> Historical archive index, not a live handoff. Git is canonical; use [current handoff](handoff.md). The linked Drive prompts predate public launch and must not trigger ZIP recovery or release-branch creation. Drive contents were not synchronized in this documentation update.

## Quick navigation

- [00-START-HERE — handoffs and navigation](https://drive.google.com/drive/folders/1mUjhyOLL1HadMPEqUqjiTzAPc0EFqSAj)
  - [AGENTS.md — repository agent rules](https://docs.google.com/document/d/1OA2ib6tDfr0G8aN7R_IWMRPQIQ-VWOeO/edit)
  - [Iteration 1.1 agent context](https://docs.google.com/document/d/1zM1vfcbDq5AAg3GoT54Y2whm8CUrmoe1/edit)
  - [Iteration 1.2 agent context — historical sync and verification](https://docs.google.com/document/d/1nTLD5YbFN5VEUY3_D0bdXI9hu9gsCblx/edit)
  - [V1.2 GitHub Code handoff prompt — historical prompt, retired](https://docs.google.com/document/d/19PMBppPVOwG_pnBS7vFa-Mg8zZBxyvLF/edit)
- [01-PILOTO — original pilot baseline](https://drive.google.com/drive/folders/1jwUd6qG6oPUi_lNT46mmvTphZBYhK6Lu)
- [02-ITERATIONS](https://drive.google.com/drive/folders/1fzSdsRLGSUrMjWeE0l7qSZCW61RBb3ov) → [V1.1 snapshot](https://drive.google.com/drive/folders/1ItjROAPQyz7ExckYwoHD4swzTBrDpMOO) → extracted repository [mapa-palmitas](https://drive.google.com/drive/folders/1POd0tfElGCxUpxOUmIX3dFmtVV5O34hU)
- [V1.2 development snapshot folder](https://drive.google.com/drive/folders/1yiXLXHgcGkNenjThtqswyFL6HyzvBakN) → `mapa-palmitas-v1.2-dev-2026-12-16.zip` (refreshed source snapshot with audited README/docs; not a final release)
- [03-RELEASES](https://drive.google.com/drive/folders/1fxC_1Hd7ykQCWGe1rM0KGdpDAaZ4IBSo) → [V1.1](https://drive.google.com/drive/folders/1NDQkTrJn-3SRQlzxUeWCyXIJKi7LJHGA)
  - [V1.1 ZIP archive](https://drive.google.com/file/d/1CqTgOmHIFkrTJa3jnO7AJyMkQNsKnAch/view)
  - [V1.1 architecture proposal](https://docs.google.com/document/d/1QqhitXga5egxT-iT8YEkPWZ8uuWVWeB1/edit)
  - [Supabase staging schema migration sidecar](https://drive.google.com/file/d/1P0XiosdvuvJqanDsKF1hoVFXYuh3X0Cw/view) (supplemental; not inside the original ZIP)

## Working agreement and sync state

- GitHub is the canonical editable source of code: [ricardosalgado/mapa-palmitas](https://github.com/ricardosalgado/mapa-palmitas).
- At the handoff audit, local branch `release/v1.2` was based on commit `2a535de` and contained uncommitted V1.1 implementation plus V1.2 rendering/documentation changes. No commit/push was made from the previous chat; the remote check showed only `main` at `2a535de`. Do not assume GitHub contains the snapshot until the new GitHub-connected agent verifies it.
- `02-ITERATIONS/V1.2` holds the source ZIP snapshot, not a final release. For a new Code chat, compare the archive to the live GitHub repository before importing anything; avoid overwriting newer remote work. Publish only on the version branch `release/v1.2`, keep `main` unchanged, and open a review/PR when possible.
- `docs/source-catalog-and-research.md` and the rest of the audited repo docs are included in the refreshed V1.2 source ZIP. They are the persistent source context; Drive is an archive/handoff, not a second editable code tree.
- `01-PILOTO` is a historical baseline. Do not replace or use it as the current application source.
- `02-ITERATIONS/V1.1` is a frozen V1.1 reference; `03-RELEASES/V1.1` keeps the original archive/proposal and the clearly labelled schema sidecar.

## Visualizing the app

The app needs a reachable PostgreSQL database at runtime. Use a private `.env.local` with `DATABASE_URL` and follow the “Ejecución local” section in the current repository `README.md`. Use a disposable local database for schema experiments. The existing Supabase instance is development/staging and already seeded; do not reseed it to test UI. At the prior check no Vercel project/deployment was registered; Preview requires a GitHub branch, linked project and a secret staging DB URL.
