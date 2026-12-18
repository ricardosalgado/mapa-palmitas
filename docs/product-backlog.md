# Product backlog — owner observations, 2026-12-17

## Confirmed baseline

Owner reports the e4759c6 protected Preview now responds OK and works in a desktop browser after configuring the official Supabase database CA. This is owner-reported manual validation, not agent browser E2E. The Android Chrome screenshot shows thematic layers loaded but the map is squeezed between persistent side panels. It does not by itself validate all interaction acceptance tests.

## P1 — Mobile map-first layout (implemented, real-device acceptance pending)

**Owner direction:** floating/collapsible panels with a draggable expansion pattern, similar to a map bottom sheet. Keep one responsive application, not a separate mobile version.

Implemented with non-modal bottom sheets below 1024px; desktop sidebars remain. Buttons and handle snap between collapsed/partial/expanded states; only filters OR information is shown. Map height reserves sheet space rather than obscuring attribution. Dedicated ResizeObserver maintains the canvas. Keyboard Escape closes and returns focus. Browser layout regression uses synthetic API data and blocks ALL external tile/DEM/font requests; this is not live cartography/DB validation.

Acceptance criteria (real Android/virtual-keyboard QA still pending):

- At widths 360, 390, 412 and 768 CSS pixels, the map fills the available viewport and no persistent sidebars squeeze it into a strip or cause horizontal scrolling.
- Filters/layer browser and feature detail use one active mobile sheet at a time, with collapsed, partial and expanded states. A dedicated handle changes height without accidentally panning the map.
- Provide equivalent tap buttons for expand/collapse/close; dragging must not be the only interaction. Include labels, keyboard support, focus handling and appropriate minimum touch targets.
- Header/search/basemap controls adapt to narrow screens; consider safe-area insets, dynamic mobile viewport height, browser chrome and the virtual keyboard.
- Closing/collapsing detail must not clear filters or move/zoom the map. Selecting a feature must not trap the user behind a full-screen panel.
- Keep MapLibre container sizing correct (`resize`/ResizeObserver as appropriate); preserve worker setup, boundary/reference non-selection and point/line/polygon visibility toggles.
- Keep visible attribution and navigation controls clear of the sheet, including landscape mode.
- Test on real Android Chrome (owner screenshot baseline) and desktop regression, with long feature names, all filters, keyboard open and orientation changes.

## Pilot basemap follow-up

Owner observed API KEY REQUIRED watermarks in CARTO. The active clear/dark CARTO choices are paused, not worked around with CSS, caching, proxies or hidden attribution. OSM standard is the new initial basemap; existing OpenTopoMap and Esri alternatives remain. This changes the basemap only, not thematic geometry, source data, colors or symbols. Restore CARTO only after an authorized provider configuration and usage terms are verified.

Official OSM raster tile policy checked narrowly on 2026-12-17: https://operations.osmfoundation.org/policies/tiles/ . The pilot uses direct browser HTTPS requests, normal browser cache/referrer behavior, visible copyright attribution and no bulk/offline download or prefetch feature. OSM public tiles are best-effort with no SLA, not an unlimited free production service. Review provider capacity/terms before a large public campaign; do not run automated tile-scraping visual tests.

## Public data minimization

Read-only metadata inventory found 699 features, 14 layers, 25 sources. States: 686 verificado_osm, 6 publicado, 7 por_verificar (uncertainty must remain visible). Eight features have a top-level telefono property; raw nested etiquetas_osm occurs in 686. No contact values were requested or copied into logs/docs.

Owner-approved publication policy now includes scalar place/service contact channels: phone/address/house number, website, public email and social links. Known OSM contact tags are explicitly projected; private contribution-author contacts/identities, arbitrary nested tags and unknown fields remain excluded. This supersedes the earlier blanket contact exclusion, without changing stored data. Web links allow HTTP(S) only; phone/mail/WhatsApp links have constrained formats. The production DB is separated for operational stability, NOT for contact redaction. Normalized taxonomy arrays and canonical descriptions/source attribution remain. Raw DB detail and contribution payload endpoints were already blocked/removed. Stored data is unchanged. Free-text descriptions/names/source URLs still need an editorial privacy/content review before broad public launch; an allowlist is not a guarantee that all authored text is safe.

## Remaining release gates

1. Owner visual QA of the new OSM default, basemap switching, thematic colors/selection/toggles, empty clicks, worker and current sheets on desktop; mobile acceptance is explicitly open.
2. Owner approved current editorial texts on 2026-12-17. This closes the editorial approval gate, not legal/field verification or an exhaustive privacy audit; the seven unverified records must not be presented as field verified.
3. Decide production DB ownership, backup/restore and separation from staging. No automatic conversion of current staging or reseeding.
4. Confirm public URL, deployment protection/access and usage expectations. No production publication or merge without approval.
5. Admin-authorized, expiring/single-use workshop invitations are future work, not implemented by an environment toggle or shared password.
