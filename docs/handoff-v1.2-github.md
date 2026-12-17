# V1.2 handoff — GitHub Code chat

**Prepared:** 2026-12-16
**Target repository:** [ricardosalgado/mapa-palmitas](https://github.com/ricardosalgado/mapa-palmitas)
**Working version:** `release/v1.2` (version branch, not a thematic branch)
**Drive transfer folder:** [02-ITERATIONS/V1.2](https://drive.google.com/drive/folders/1yiXLXHgcGkNenjThtqswyFL6HyzvBakN)

## Handoff facts — read before modifying code

### Repository synchronization

- The current Arena chat's GitHub connector returned `unsupported`; it could not commit or push.
- Local source branch: `release/v1.2`, based on `2a535de` (`Versión base generada en Arena AI`). The working tree contains uncommitted V1.1 taxonomy/database/API/UI work and V1.2 MapLibre/Next.js rendering fixes, plus the documentation audit in this snapshot.
- The last `git ls-remote --heads origin main release/v1.2` check returned only `main` at `2a535de5ff1a1ef1f8b19849c63312f5785533df`; `release/v1.2` was not published then. The ZIP in Drive is the only complete transfer snapshot known from this chat. It is a development snapshot, **not a commit, release or proof that GitHub is current**.
- In the new chat, inspect the current remote first. If `release/v1.2` still does not exist, create it from the latest `main`, then import/reconcile the contents of the V1.2 ZIP (whose archive root is `mapa-palmitas/`) without overwriting any newer remote work. If the branch now exists, inspect its history and compare before writing. Keep `main` unchanged. Commit/push only to the version branch when the connected GitHub tools permit it, then open a review/PR if supported.
- Do not recreate the old thematic branch name `feat/ejes-territoriales-y-gobernanza`. It is historical only.

### Current architecture

- Next.js 16, React 19, TypeScript, MapLibre GL JS 6, Drizzle ORM and PostgreSQL via `node-postgres`.
- Geometry is GeoJSON in PostgreSQL JSONB; PostGIS is not currently used. `features.layer_id` is required and `source_key` uniqueness is scoped to a layer. Cross-layer deduplication/shared layer memberships are not implemented.
- `taxonomy_terms` and `feature_taxonomies` implement controlled, multi-valued vocabularies. The API serializes them to `vocaciones`, `productos`, `modalidades` and `funciones_red`; filters are OR within a group and AND across groups. Taxonomy backfill is additive so it does not erase curated relations; imports may replace only stale automatic assignments.
- `src/db/migrate.ts` is runtime `CREATE TABLE/INDEX IF NOT EXISTS`. It does not alter existing columns. `src/db/taxonomies.ts` ensures terms and backfills; `src/db/seed.ts` loads the complete base catalog only when `layers` is empty. On an initialized DB it backfills taxonomies and returns; it does not refresh the source registry. Drizzle Kit push is not the schema-deployment workflow. Future structural changes need a reviewed, versioned SQL migration, tested on a disposable DB and kept aligned with the Drizzle schema/runtime DDL.
- The existing Supabase project `mapa-palmitas` (`zxteiygwyzbywxurnmbz`) is development/staging, already migrated and seeded/backfilled. The owner confirmed HTTP 200 for `/api/layers`, `/api/features`, `/api/contributions`, `/api/stats`, and `/api/sources`. **Do not reseed or mutate staging for map-render QA.** Never request or paste the DB secret into chat.
- Planning records are documentary/editorial only; they are not spatial restrictions or relations to features. Read `docs/arquitectura-relacional-ejes.md` for detail.

### V1.2 render fixes and recorded checks

- `src/components/map-view.tsx` omits `line-dasharray` for the corregimiento outline instead of assigning `undefined`.
- It sets the MapLibre 6 worker with `setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString())` before constructing the map.
- Sources/style layers are installed idempotently and visibility for new/existing layers is synchronized with the current toggles.
- Recorded checks: `npm run typecheck` passed; `npm run lint` passed with one pre-existing font warning in `src/app/layout.tsx:30`; `npm run build` passed with a placeholder `DATABASE_URL` (compile only; not DB validation). Local development and production worker assets returned HTTP 200. No browser E2E was run in the old workspace.
- The staging seed/backfill and main API 200s were confirmed by the owner. Do not repeat those checks by mutating staging.

### New browser observation — pending implementation fix

The owner reports from a local browser that clicking an apparently empty place inside the corregimiento causes the map to auto-focus/zoom to a point near the boundary of vereda La Suiza. Expected behavior:

1. Do not auto-focus, fly, jump or zoom because of this empty-area click.
2. If a feature selection/detail panel is active, clear it (and close the detail panel if that is the normal empty-selection behavior).
3. Preserve the current viewport, boundary polygon, vereda reference points and all existing colors/symbology.
4. Clicking a genuine thematic feature should continue to select it as designed; a blank-map click must not be interpreted as a click on a non-selectable boundary/reference geometry.

Code inspection suggests a hypothesis, not a confirmed root cause: the click handler in `src/components/map-view.tsx` queries rendered `:circle`, `:line` and `:fill` layers; a polygon fill such as `limite-corregimiento:fill` may count as a hit over visually empty space, then `openFeature()` in `src/components/map-app.tsx` may focus a coordinate of the selected geometry. The owner specifically observed a jump toward the La Suiza boundary point, so reproduce in a browser and log the actual `layer.id`, feature ID/geometry, and handler path before fixing. Consider keeping boundaries/reference layers non-selectable and making the empty-click path only clear selection. Do not remove/hide boundaries or change their data/style to mask the bug.

## Persisted project notes — avoid repeated work

- Read `README.md` for current setup, runtime DDL/seed behavior and regression checks.
- Read `docs/source-catalog-and-research.md` before source research. It consolidates 25 source entries and prior findings for GeoMedellín, ArcGIS Hub, the District map catalog, Gerencia de Corregimientos, OSM/Overpass, AMVA/SIATA, IGAC/Catastro, DANE, RNT, planning instruments, community sources and tools. It flags licences/availability that require item-level confirmation. No broad web search is needed for the click fix; do only targeted checks for genuinely missing, current facts.
- Read `docs/agent-context.md` for test and Drive status, and `docs/drive-index.md` for the archive structure.
- Source counts are a dated snapshot only: `data/osm/_stats.json` says 4,108 elements consulted, 687 filtered OSM features, plus 12 curated/reference points in a fresh seed (699 initial feature rows). Zero OSM hits do not mean a local service does not exist.
- Boundary GeoJSON is from OSM relation 3541284, not the official District vector. Eight vereda features are approximate points, not polygons. Paths do not prove access or safety.
- POT Acuerdo 80/2026 and historical Acuerdo 48/2014 are distinct; definitive POT map annexes still need verification before rendering legal restrictions. Keep POMCA approved version separate from its adjustment process; approved cartography/vigency needs an official act/map check. Keep adopted tourism policy separate from new formulation.
- No Vercel project/deployment was registered at the prior check. Preview requires the branch on GitHub, a linked Vercel project and a secret, reachable staging `DATABASE_URL`; never deploy with a fake runtime URL.

## Paste-ready startup prompt

```text
Continúa el proyecto Mapa Palmitas en modo Code usando el conector de GitHub para ricardosalgado/mapa-palmitas. Antes de editar, inspecciona el repositorio remoto, las ramas, los commits y cualquier versión `release/v1.2` existente. No asumas que GitHub ya contiene el código descrito abajo: el chat anterior no pudo usar GitHub y dejó su rama local sin commit ni push.

TRANSFERENCIA DEL CÓDIGO
La rama local previa era `release/v1.2`, basada en `2a535de`, pero el remoto solo mostraba `main` en ese commit. El árbol local incluía el trabajo V1.1 de taxonomías/DB/API/UI más los arreglos V1.2 de MapLibre y la documentación. La copia completa se guardó como `mapa-palmitas-v1.2-dev-2026-12-16.zip` en la carpeta de Drive https://drive.google.com/drive/folders/1yiXLXHgcGkNenjThtqswyFL6HyzvBakN. Si el repositorio remoto no tiene esos cambios, descarga/revisa ese ZIP y compara sus archivos (raíz interna `mapa-palmitas/`) con la rama remota antes de importarlos; no sobrescribas cambios más recientes. Si `release/v1.2` no existe, crea esa rama de versión desde el `main` remoto actual. Mantén `main` intacta; publica commits en `release/v1.2` si el conector lo permite y abre PR/revisión cuando sea posible. No uses el nombre temático histórico `feat/ejes-territoriales-y-gobernanza`.

DOCUMENTACIÓN A LEER ANTES DE INVESTIGAR O EDITAR
- `README.md`: arquitectura/ejecución actual y validación.
- `AGENTS.md`: reglas de trabajo.
- `docs/agent-context.md`: sincronización, pruebas, staging y Vercel.
- `docs/source-catalog-and-research.md`: fuentes oficiales/comunitarias, formatos, alcances, licencias y vacíos ya conocidos. No repitas la investigación general; usa solo verificaciones web puntuales si la tarea requiere un dato vigente que no esté resuelto.
- `docs/arquitectura-relacional-ejes.md`: decisiones de taxonomías y relaciones.

ESTADO TÉCNICO CONOCIDO
La app usa Next.js 16/React 19, MapLibre GL JS 6 y PostgreSQL/Drizzle. Las geometrías son GeoJSON en JSONB, no PostGIS. `features.layer_id` es obligatorio y la deduplicación entre capas no existe. El DDL de `src/db/migrate.ts` usa `CREATE TABLE/INDEX IF NOT EXISTS`; no altera columnas existentes. Drizzle Kit no es el mecanismo de despliegue de esquema; para cambios estructurales crea migración SQL versionada y prueba primero en DB desechable. El Supabase conectado es solo desarrollo/staging, ya migrado y sembrado; el propietario confirmó HTTP 200 en las rutas principales. No re-seedearlo ni modificarlo para depurar el mapa, y nunca solicites secretos de conexión por chat.

Los arreglos MapLibre V1.2 que deben conservarse son: (1) omitir `line-dasharray` en el límite cuando no aplique; (2) setear el worker con `setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString())` antes de crear el mapa; (3) fuentes/capas idempotentes y visibilidad sincronizada en toggles. En la sesión anterior pasaron typecheck, lint (una advertencia de fuente preexistente en `src/app/layout.tsx:30`) y build con URL ficticia; workers local dev/prod dieron HTTP 200. Eso no prueba E2E ni conexión DB.

PRIORIDAD DE ESTA CONTINUACIÓN: corregir el clic en espacio aparentemente vacío. El propietario observó en navegador local que un clic dentro del límite del corregimiento autoenfoca/zoomea hacia un punto del borde de la vereda La Suiza. Comportamiento esperado: no mover ni zoomar la cámara; limpiar la selección activa y cerrar el panel de detalle si aplica; mantener el polígono de límite, puntos de vereda, colores y simbología exactamente como están. Un clic sobre un feature temático real debe conservar su selección normal.

Hipótesis a comprobar, no asumir como causa: el handler `map.on("click")` en `src/components/map-view.tsx` consulta capas `:circle`, `:line` y `:fill`, por lo que un polígono de límite puede aparecer como hit incluso en un área visualmente vacía; `openFeature()` en `src/components/map-app.tsx` enfoca la primera coordenada de cualquier feature seleccionado. Reproduce el caso en browser, registra `layer.id`, feature ID/geometría y ruta del callback, y confirma exactamente por qué salta hacia La Suiza. Implementa la solución más pequeña para que límites/referencias no sean seleccionables como objetos temáticos y un clic sin hit solo limpie selección, sin setFocus/flyTo/fitBounds. No ocultes/eliminines límites ni cambies datos/estilos para esquivar el síntoma. Si no hay navegador automatizado, agrega una nota explícita de QA manual pendiente y entrega pasos reproducibles.

Aceptación: sin saltos de cámara al hacer clic vacío; selección real sigue funcionando; límites/veredas/colores permanecen; sin regresión de worker ni error de line-dasharray; point/line/polygon toggles continúan funcionando. Corre `npm run typecheck`, `npm run lint`, `npm run build` (usa DATABASE_URL solo para compilar, no afirmes que valida DB) y `git diff --check`. No toques producción, no repitas seed/backfill en staging y no cambies schemas salvo que la inspección demuestre que hace falta. Al terminar, resume archivos, pruebas, cualquier QA manual pendiente y estado exacto de branch/commit/push.
```
