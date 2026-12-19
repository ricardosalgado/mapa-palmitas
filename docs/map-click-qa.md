# V1.2 map selection fix — 2026-12-17

> Historical implementation evidence and regression recipe. The fix is integrated and the owner has accepted general desktop/Android operation after public launch. Old statements about unavailable browsers/deployment refer to the original check only. Do not enter capture mode on the public viewer: editing remains closed. Detailed original-hit reproduction was not recorded.

## Scope and evidence

Remote inspection found only `main` at `2a535de`, no `release/v1.2`, tags, releases or PRs. The Drive ZIP `mapa-palmitas-v1.2-dev-2026-12-16.zip` was compared file-by-file before restoration in commit `0fd0fb3`. All existing GeoJSON files were byte-identical. No newer remote source changes were present. The ZIP and extracted scratch files are not tracked.

This session is fixed to `arena/0e09f24b-mapa-palmitas`; no other branch was created or modified. Historical documents describing a local `release/v1.2` refer to the preceding session, not this checkout. Publication uses the Arena branch and a review PR; `main` must not be merged without owner approval.

### Static callback trace (not a browser reproduction)

Before this fix, the click query included `limite-corregimiento:fill`. A rendered MultiPolygon fill can hit anywhere inside it, not just on its outline. Its serialized `__feature` is passed to `onSelect` → `MapApp.openFeature` → `firstCoord` → `setFocus` → `MapView` focus effect → `flyTo` at zoom 15.8.

The checked-in boundary has source ID `osm/relation/3541284`, geometry `MultiPolygon`, first coordinate `[-75.7182504, 6.338667]`. Its database UUID and the actual rendered hit in the owner's browser are **not captured**. This explains a possible jump to a boundary vertex; it does not independently confirm that the reported La Suiza click hit this feature.

No browser executable or browser automation tool is installed in this workspace. **Browser reproduction, exact hit logging, and visual acceptance remain manual QA pending.** No staging API calls, seed, backfill, migration or deployment were run.

## Small runtime change

- `src/lib/map-selection.ts` excludes `limite-corregimiento` and `veredas-oficiales` from selectable targets, regardless of geometry role. Other thematic point/line/polygon targets remain selectable, including settlements and newly added themes.
- `map-view.tsx` uses that same predicate for clicks and pointer cursor. Exact roles exclude decorative line casing/halos/labels. An empty allowlist skips the query.
- No hit still calls `onSelect(null)`. The unchanged `openFeature(null)` clears selection and closes the detail panel; it does not call `setFocus`, `flyTo` or `fitBounds`.
- No style, color, geometry, source payload, toggle, worker setup or database code was changed by the click fix.

## Reproducible manual QA

Use the owner's already configured local development environment. Do not reset, re-seed or backfill staging. Do not configure a dummy URL for runtime.

1. Start `npm run dev`, hard refresh, open DevTools Console and Network. Verify the MapLibre worker returns HTTP 200 JavaScript; no worker-load or `line-dasharray ... undefined` errors.
2. To capture the original issue, use a separate local checkout at restoration commit `0fd0fb3` (do not change the active Arena branch). In `map-view.tsx`, set a breakpoint just after `queryRenderedFeatures`. Click a visually empty area inside the boundary. Record `event.lngLat`, all `hits.map(h => ({layer: h.layer.id, id: h.id, feature_id: h.properties?.feature_id, geometry: h.geometry.type}))` and the parsed `__feature` ID/type/first coordinate. Step into `onSelect`, `openFeature` and `setFocus` to verify the actual callback route. If the hit is different, retain that evidence rather than assuming La Suiza's origin.
3. On the fixed branch, activate boundary and vereda references and clear thematic layers. Select a thematic object first if necessary, then click empty space inside the boundary, near its edge, on a vereda anchor, and outside the boundary. Detail/selection must clear; center, zoom, bearing and pitch must remain unchanged. Repeat with no prior selection. Cursor must not advertise a reference overlay as selectable.
4. With all layers active, click a real thematic Point, LineString and Polygon. Each must still open its normal detail/selection and focus behavior. Click empty space again: detail closes, marker/highlight clears, camera stays put.
5. Compare boundary outline/fill, vereda points, labels, colors and symbols with the restoration commit: unchanged. Toggle **Ninguna / todas**, then point, line and polygon layers individually. Re-enable them after filter/data changes and verify visibility matches toggles.
6. Enter capture mode. Clicking inside the boundary or on a thematic object must still set the capture point rather than open details. Exit capture mode and repeat empty-click deselection.

## Checks run in this workspace

- `node --experimental-strip-types --test tests/map-selection.test.mjs`: 4 passed (reference exclusions, thematic geometry roles, decorations, reference-only/mixed allowlists). Node 22 emits a harmless module-type warning; these are policy unit tests, not MapLibre/React E2E tests.
- `npm run typecheck`: passed.
- `npm run lint`: passed with the single pre-existing font warning at `src/app/layout.tsx:30`.
- `npm run build`: passed, Next.js 16.4.6/Turbopack, with a non-routable build-only `DATABASE_URL`. This does **not** validate a database or runtime endpoints.
- `git diff --check`: passed.
- `npm install --no-package-lock`: reported 4 moderate dependency vulnerabilities. No unrelated dependency upgrades were made.

The worker and line-dasharray fixes compile and are unchanged; their runtime/browser checks and point/line/polygon toggle acceptance are still pending as described above.
