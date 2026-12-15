# Palmitas · Mapa vivo
### Mapa interactivo, actualizable y colaborativo del Corregimiento 50 – San Sebastián de Palmitas (Distrito de Medellín)

Piloto fullstack que integra en un solo lugar la información cartográfica pertinente del corregimiento:
red de caminos, lugares histórico-culturales, posadas y alojamientos, fincas de vocación turística,
puntos de suministro de bienes y servicios, límites y veredas, hidrografía, cerros y relieve.
La interactividad del piloto es la **activación de capas**, más un flujo completo de **aporte ciudadano →
moderación → publicación** y un **importador GeoJSON** para agregar temas nuevos sin tocar código.

---

## 1. ¿Qué existe ya? (resultado de la investigación)

| Pregunta | Respuesta |
| --- | --- |
| ¿Existe un mapa interactivo público con todas estas capas para Palmitas? | **No.** El Distrito publica el plano del corregimiento en su Catálogo de Mapas (PDF 1:17.000, Decreto 346 de 2000) y descargas GDB/SHP/KML en GeoMedellín / ArcGIS Hub. Hay un geovisor institucional general (*Mapas Medellín*), pero no un visor temático del corregimiento ni colaborativo. |
| ¿Qué repositorios se pueden aprovechar? | GeoMedellín y su portal ArcGIS Hub (datos oficiales), Catálogo de Mapas (fichas por vereda), Gerencia de Corregimientos de Antioquia (plano de las 8 veredas, 2022), OpenStreetMap (relación **3541284** + Overpass + polygons.openstreetmap.fr), Metabolism of Cities Data Hub (GeoJSON de comunas/corregimientos), SIATA y datos abiertos del AMVA (ambiental), IGAC/Catastro Antioquia y DANE (base y códigos), Registro Nacional de Turismo (validación de alojamientos), uMap / HOT Tasking Manager / Mapillary (captura y verificación comunitaria), MapLibre GL JS / Leaflet / Turf.js / QGIS / PostGIS (motor). |
| ¿Cuál es la cobertura real hoy? | Extracción OSM ejecutada para este piloto: **457 tramos viales** (Ruta 62 Medellín–San Jerónimo, Túnel Fernando Gómez Martínez, Antigua Vía al Mar, vías veredales, 141 caminos/senderos), **111 cauces** con 33 quebradas nombradas, **79** elementos naturales, **13** centros poblados/localidades, **12** equipamientos de salud/educación/gobierno, **7** gastronómicos, **4** predios agropecuarios, **1** alojamiento y **2** culturales. |
| ¿Dónde está el vacío? | En la capa económico-turística y patrimonial: posadas, fincas de vocación turística, comercio de detalle, paraderos y sitios de memoria. Ese vacío es exactamente lo que cierra el módulo colaborativo. |
| ¿Y los límites veredales? | Las **8 veredas** están documentadas (La Suiza, La Sucia, Urquitá, Palmitas Sector Central, Volcana-Guayabal, La Frisola, La Aldea, Potrera-Miserenga), pero los **polígonos no se descargan con un clic**: se solicitan al DAP con el formato FO-GINF 60 (procedimiento PR-GINF 024). El piloto publica puntos de referencia anclados a evidencia real (escuelas veredales, caseríos, quebradas) y deja la capa lista para recibir el polígono por importación. |

## 2. Método recomendado (y por qué)

**Visor propio MapLibre GL JS + PostgreSQL (GeoJSON en `jsonb`) + API REST + importadores automáticos +
flujo colaborativo con moderación.** Alternativas evaluadas:

- *Google My Maps / uMap*: cero desarrollo, pero sin API ni modelo de datos propio → útiles para el taller de captura, no como sistema permanente.
- *ArcGIS Online + Hub*: dato oficial potente, pero con costos/licencias y gobernanza centralizada → se usa como **fuente**, no como visor del corregimiento.
- *QGIS2Web / export estático*: mapa congelado, sin actualización ni aportes → descartado como producto (QGIS sí entra como editor).
- *Leaflet + GeoJSON en GitHub Pages*: gratis y versionable, pero la comunidad no aporta sin saber git → superado por BD + API.
- *Kepler.gl / deck.gl*: excelente para volúmenes masivos y 3D → complemento futuro.

Ventajas del método elegido: permanente, actualizable (sincronización OSM re-ejecutable), extensible (capas nuevas por API),
colaborativo con trazabilidad, sin costo de licencias, operable por agentes de IA vía HTTP, y con lectura topográfica real
(sombreado de relieve y terreno 3D con DEM abierto).

## 3. Arquitectura

```
Fuentes ──▶ Ingesta ─────────────▶ PostgreSQL ─────▶ API REST ─────▶ Visor MapLibre
OSM/Overpass  scripts/import-osm.py   layers            /api/layers      5 mapas base
polygons.osm  POST /api/import        features          /api/features    hillshade + 3D
GeoMedellín   POST /api/layers        contributions     /api/contributions  14+ capas
ArcGIS Hub    POST /api/features      sources           /api/import      fichas, búsqueda
uMap / GPS    POST /api/admin/sync    import_batches    /api/stats       aporte con clic
RNT / SIATA                           activities        /api/sources     moderación
```

- `scripts/import-osm.py`: consulta 5 espejos Overpass con reintentos, recorta al polígono del corregimiento,
  traduce etiquetas a alias en español y escribe `data/osm/*.geojson` (+ `_stats.json` y caché `_raw_*`).
- `src/lib/catalog.ts`: configuración declarativa de grupos, capas, simbología, mapas base, semillas curatoriales,
  fuentes y el informe de investigación. Agregar un tema = agregar una entrada (o usar el formulario *Nueva capa*).
- `src/db/schema.ts` + `src/db/migrate.ts`: esquema Drizzle y DDL idempotente. Migración prevista a PostGIS
  (`geometry` + índice GiST) cuando lleguen los polígonos veredales oficiales.
- `src/db/seed.ts`: siembra automática en el primer request (capas, 699 objetos OSM/curatoriales, 25 fuentes,
  7 aportes de ejemplo en cola de moderación, bitácora).

## 4. Capas del piloto

| Grupo | Capas | Objetos |
| --- | --- | --- |
| Territorio y límites | Límite del corregimiento · Veredas (8) – puntos de referencia · Centros poblados y localidades | 1 · 8 · 13 |
| Movilidad y caminos | Red de caminos y vías (6 clases simbologizadas) · Paraderos y transporte | 457 · 0 |
| Turismo y hospedaje | Posadas y alojamientos · Fincas de vocación turística · Miradores y altos paisajísticos | 1 · 4 · 4 |
| Bienes y servicios | Gastronomía y paradores · Comercio y abastecimiento · Salud, educación y servicios públicos | 7 · 0 · 12 |
| Cultura y patrimonio | Patrimonio histórico y cultural | 2 |
| Ambiental y topográfico | Hidrografía · Naturaleza, cerros y bosques | 111 · 79 |

Las capas con 0 objetos no son un error: muestran el vacío de la fuente y son el objetivo de la primera campaña
colaborativa (hay aportes de ejemplo esperando moderación para estrenarlas).

## 5. Cómo correrlo

```bash
npm install
npx drizzle-kit push          # crea el esquema (también se crea solo con el DDL idempotente)
npm run build && npm run start
```

La base de datos se siembra sola en la primera petición a `/api/layers`.

Mantenimiento del dato:

```bash
python3 scripts/import-osm.py          # re-extrae OSM y regenera data/osm/*.geojson
curl -X POST http://localhost:3000/api/admin/sync   # re-importa a la BD (upsert, no duplica)
```

## 6. API

| Método y ruta | Uso |
| --- | --- |
| `GET /api/layers` | Capas con conteos y aportes pendientes |
| `POST /api/layers` | Crea una capa temática nueva (slug, grupo, color, geometrías) |
| `GET /api/features?layers=&vereda=&q=` | GeoJSON por capas, filtro por vereda o búsqueda |
| `POST /api/features` | Aporte ciudadano (propuesta a moderación o publicación directa) |
| `PATCH /api/features/:id` · `DELETE /api/features/:id` | Corrección / retiro de un objeto |
| `GET /api/contributions?estado=` | Cola de aportes |
| `POST /api/contributions` | Propuesta tipada (`nuevo`, `correccion`, `enriquecimiento`, `eliminacion`, `gestion`) |
| `PATCH /api/contributions/:id` | Moderación: `aprobada` publica, `rechazada` archiva con nota |
| `POST /api/import` | Importador GeoJSON universal (capa existente o nueva, upsert por `source_key`) |
| `POST /api/admin/sync` | Re-sincronización desde `data/osm/*.geojson` |
| `GET /api/stats` · `GET /api/sources` · `GET /api/research` | Inventario, fuentes/repositorios e informe de investigación |

## 7. Gobernanza y licencias

- **Editor ciudadano**: aporta con clic en el mapa; todo entra como propuesta con autor y precisión declarada.
- **Moderador** (JAL, Gerencia de Corregimientos, academia): aprueba, corrige o rechaza con nota.
- **Administrador de datos**: ejecuta importadores, crea capas y revisa la bitácora.
- **Estados del dato**: `verificado_osm`, `publicado`, `por_verificar`. Cada ficha muestra su fuente y su estado.
- **Atribución**: © colaboradores de OpenStreetMap (ODbL 1.0) para las capas OSM; Distrito de Medellín –
  GeoMedellín/DAP (CC BY-SA 4.0) para datos oficiales; teselas de CARTO, OpenTopoMap y Esri; DEM de
  AWS Terrain Tiles (datos abiertos).

## 8. Ruta con agentes de IA

Fase 0 descubrimiento de fuentes · Fase 1 extracción y normalización · Fase 2 modelo de datos y API ·
Fase 3 visor · **Fase 4 captura comunitaria (siguiente)** · **Fase 5 límites veredales oficiales (siguiente)** ·
Fase 6 operación permanente con QA topológica. El detalle, los riesgos y las mitigaciones están en el panel
**Investigación** del visor y en `src/lib/catalog.ts` (`RESEARCH`).
