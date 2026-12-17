# Palmitas · Mapa vivo

> **Piloto actualizado:** el propietario confirmó conexión y visualización en escritorio en la preview protegida. OSM estándar pasa a ser el mapa base inicial; las opciones CARTO quedan pausadas por su aviso de API key. La API minimiza atributos públicos sin borrar datos almacenados. La adaptación móvil mediante paneles plegables está pendiente: ver [backlog y criterios](docs/product-backlog.md). Esta nota sustituye los estados históricos de publicación inferiores.


> **Actualización 2026-12-17:** una sola aplicación, consulta pública sin login y edición cerrada en servidor. Las rutas ya no inicializan ni siembran la DB al recibir visitas; los controles de edición/importación/moderación están deshabilitados. Node 22.x y lockfile versionado (`npm ci`). Las referencias históricas a inicialización automática más abajo quedan sustituidas por este comportamiento. Ver [despliegue y conexión segura](docs/public-viewer-deployment.md). El proyecto Vercel está creado, pero falta vinculación GitHub, credencial y despliegue; aún no hay mapa público online.


Visor cartográfico interactivo del Corregimiento 50 — San Sebastián de Palmitas, Distrito de Medellín. Esta aplicación reúne capas geográficas, filtros transversales, fuentes documentales y un flujo básico de aportes y moderación. La cobertura oficial y comunitaria no es equivalente: cada geometría debe conservar su procedencia, licencia, fecha y nivel de certeza.

> **Estado del alcance:** aplicación en desarrollo. El mapa no sustituye cartografía oficial ni certifica límites, derechos de paso, acceso, seguridad, vigencia normativa o prestación de servicios. La capa actual de límite usa geometría comunitaria OSM; los puntos de veredas son referencias aproximadas, no polígonos oficiales.

## Funcionalidad actual

- Visor en Next.js 16 / React 19 con MapLibre GL JS 6, mapas base externos, relieve opcional y capas temáticas activables.
- Catálogo de **14 definiciones de capa** en `src/lib/catalog.ts`, organizadas en territorio, movilidad, turismo, servicios, cultura y ambiente. Se pueden crear capas adicionales por API.
- Geometrías GeoJSON servidas desde PostgreSQL; cada feature conserva su `layer_id` principal y sus atributos en `properties`.
- Clasificaciones controladas y transversales para `vocaciones`, `productos`, `modalidades` y `funciones_red`. Se filtra con OR dentro de un grupo y AND entre grupos.
- Registro de fuentes, búsqueda, fichas de features y endpoints de aportes, correcciones, moderación e importación GeoJSON.
- Catálogo documental de planeación. **No** es una base relacional de iniciativas ni una capa jurídica de determinantes.

### Límites de arquitectura y de dato

- El mapa almacena geometrías en JSONB, no en columnas PostGIS. El esquema conserva `features.id` y `features.layer_id` para compatibilidad.
- `source_key` es único solo dentro de una capa. La deduplicación entre capas y la pertenencia de un mismo feature a varias colecciones **no están implementadas**.
- `limite-corregimiento` se deriva de la relación comunitaria [OSM 3541284](https://www.openstreetmap.org/relation/3541284); no es el vector oficial del Distrito. La referencia al Decreto 346 de 2000 no cambia la procedencia comunitaria del GeoJSON almacenado.
- `veredas-oficiales` presenta ocho puntos de referencia aproximados. No reemplazan polígonos oficiales; la asignación de `vereda` por proximidad tampoco equivale a un cruce point-in-polygon con cartografía autorizada.
- El snapshot OSM en `data/osm/_stats.json` registra 4,108 elementos consultados y 687 features filtrados. Una inicialización nueva agrega ocho puntos de vereda y cuatro propuestas de mirador, para 699 features iniciales. Son conteos del snapshot en este repositorio, no estadísticas en tiempo real. Los miradores y aportes pendientes de ejemplo no deben presentarse como datos de campo verificados.
- Los ceros de la extracción OSM (por ejemplo, comercio o paraderos) describen vacíos del mapeo consultado, no la inexistencia de comercios o servicios.
- Una ruta dibujada no prueba derecho de vía, acceso público, dificultad ni seguridad. No publiques restricciones legales desde geometrías sin acto y anexo cartográfico verificables.
- Las rutas/polígonos se conservan en correcciones, pero la edición interactiva de sus trazados no está implementada. Tampoco hay autenticación/roles de API suficientes para exponer sin revisión los endpoints de escritura a producción.

Para el estado de las fuentes, alcances, formatos, licencias y vacíos conocidos, consulta [`docs/source-catalog-and-research.md`](docs/source-catalog-and-research.md). Las licencias citadas en el catálogo requieren validación por dataset/servicio antes de reutilizarlo.

## Arquitectura y flujo de base de datos

```text
Fuentes → GeoJSON/importación → PostgreSQL → API Next.js → visor MapLibre
OSM snapshot / datos revisados    layers/features    /api/layers      capas y filtros
Aportes y correcciones            taxonomías         /api/features    ficha y selección
Fuentes documentales              moderación          /api/contributions
Importación GeoJSON                bitácora           /api/import, /api/stats, /api/sources
```

Tablas actuales: `layers`, `features`, `taxonomy_terms`, `feature_taxonomies`, `contributions`, `sources`, `import_batches` y `activities`. Las definiciones Drizzle están en `src/db/schema.ts`; el DDL runtime está en `src/db/migrate.ts`; taxonomías/backfill en `src/db/taxonomies.ts`; la inicialización de datos en `src/db/seed.ts`.

### Qué ocurre al iniciar

Las rutas API llaman `ensureSeeded()`:

1. `ensureSchema()` ejecuta DDL idempotente (`CREATE TABLE/INDEX IF NOT EXISTS`).
2. Se asegura el catálogo controlado de taxonomías.
3. Si `layers` está vacía, se crean las capas, el snapshot GeoJSON, puntos curatoriales, fuentes, aportes de demostración y la bitácora; después se realiza el backfill de taxonomías.
4. Si ya hay capas, se ejecuta el backfill aditivo de taxonomías y se retorna. No se vuelve a sembrar el catálogo completo ni se sincronizan automáticamente cambios nuevos en `SOURCES`.

**Flujo de migración:** Drizzle Kit no es el mecanismo para cambiar el esquema de esta app; no existe un script de despliegue de esquema para ese flujo. `CREATE TABLE IF NOT EXISTS` tampoco modifica columnas ya existentes. Para cambios estructurales sobre bases existentes, crea una migración SQL nueva, versionada y revisada; mantén alineados `src/db/schema.ts`, el DDL runtime y las migraciones versionadas que correspondan. Prueba primero en una base desechable y documenta el impacto/rollback. `supabase/migrations/20261216173649_init_palmitas_v11_schema.sql` registra la migración inicial V1.1 aplicada al staging; no es un runner de migraciones del runtime.

El Supabase existente es **desarrollo/staging**, no producción. Ya fue sembrado/backfilled y el propietario confirmó HTTP 200 en los endpoints principales. No vuelvas a ejecutar seed/backfill ni hagas cambios en ese staging solo para probar el render. Usa una base PostgreSQL local desechable para ensayos de esquema.

## Ejecución local

Requisitos: Node.js compatible con Next.js 16 (se recomienda Node 22+) y una base PostgreSQL de desarrollo que puedas descartar. No hay archivo lock versionado; instala las dependencias declaradas en `package.json`.

1. Crea una base vacía de desarrollo y configura `.env.local` en la raíz. No uses la base de producción ni compartas credenciales en el chat.

```dotenv
# .env.local (archivo ignorado por Git)
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME
```

2. Instala y ejecuta la aplicación:

```bash
npm install
npm run dev
```

3. Abre <http://localhost:3000>. La primera ruta API que inicialice la app crea el esquema/tablas y, si la tabla `layers` está vacía, carga los datos iniciales. Con una base ya sembrada, el camino no hace una recarga completa de capas.

### Validación de código y endpoints

```bash
npm run typecheck
npm run lint
npm run build
# Antes de entregar cambios:
git diff --check
```

El build puede requerir que `DATABASE_URL` esté definida para importar la configuración de DB, pero un build exitoso no comprueba conexión, permisos, datos, migraciones ni backfill. En validación local, comprueba endpoints con la URL propia:

```bash
for path in /api/health /api/layers /api/features /api/contributions /api/stats /api/sources; do
  curl -sS -o /dev/null -w "%{http_code} %{url_effective}\n" "http://localhost:3000$path"
done
```

`/api/health` solo valida conexión SQL; las otras rutas consultan el flujo de la aplicación. No presentes respuestas 200 como prueba de QA visual.

### Regresión visual V1.2 y selección

**Actualización 2026-12-17:** el hit test ahora excluye límites y puntos veredales de referencia; el clic sin hit conserva la limpieza de selección sin enfoque. La descripción e hipótesis históricas de abajo motivaron el arreglo, pero la reproducción y aceptación visual siguen pendientes. Ver [`docs/map-click-qa.md`](docs/map-click-qa.md) para evidencia, pruebas y pasos de QA.

Las correcciones locales de renderizado V1.2:

- Omiten `line-dasharray` en el contorno del límite, en lugar de pasar `undefined`.
- Configuran `setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString())` antes de construir el mapa, para que Next.js emita el worker de MapLibre.
- Reinstalan fuentes/capas de forma idempotente y sincronizan visibilidad inicial y toggles.

Para QA manual en el navegador, reinicia `npm run dev`, haz recarga forzada y verifica:

1. Console sin `line-dasharray ... undefined` ni `Worker failed to load`.
2. Network → `worker`: asset de MapLibre responde `200` con JavaScript.
3. **Ninguna / todas** y alternancia individual de un punto, una línea y un polígono: geometría y estado de cada toggle deben coincidir, sin recargar el mapa.
4. **Interacción reportada por el propietario y aún pendiente de corregir:** al hacer clic en un espacio aparentemente vacío dentro del límite del corregimiento, el mapa no debe enfocarse ni hacer zoom a un punto del borde de la vereda La Suiza. Debe deseleccionar/limpiar la selección activa si existe, sin alterar límites, puntos de veredas ni colores. Ver `docs/agent-context.md` y `docs/handoff-v1.2-github.md` antes de cambiar el handler.

En la implementación actual, `MapView` consulta capas `:circle`, `:line` y `:fill`; un hit de polígono puede terminar en `openFeature()`, que enfoca coordenadas del feature. Es una hipótesis de código para investigar, no una causa reproducida todavía. El agente debe comprobar qué feature/layer devuelve `queryRenderedFeatures` en el clic observado, excluir capas de límites/referencia de la selección de entidades y asegurar que un clic vacío solo limpie selección, sin autoenfoque. Conservar sin cambios las geometrías y simbología durante este arreglo.

## API principal

| Ruta | Uso |
|---|---|
| `GET /api/health` | Comprueba conectividad SQL. |
| `GET /api/layers` / `POST /api/layers` | Consulta y crea definiciones de capa. |
| `GET /api/features` | GeoJSON con filtros de capa, vereda, búsqueda y taxonomías. |
| `POST /api/features` / `PATCH /api/features/:id` / `DELETE /api/features/:id` | Crear, corregir o retirar features según el flujo vigente. |
| `GET /api/contributions` / `POST /api/contributions` | Consulta y registra propuestas. |
| `PATCH /api/contributions/:id` | Modera un aporte; las correcciones apuntan al `feature_id` existente. |
| `POST /api/import` | Importa GeoJSON; el `source_key` solo evita duplicados dentro de la capa correspondiente. |
| `POST /api/admin/sync` | Re-sincroniza los archivos de `data/osm/*.geojson`; no hay ejecución programada. |
| `GET /api/stats`, `/api/sources`, `/api/research` | Estadísticas, inventario de fuentes e investigación documental. |

Los endpoints de escritura no deben exponerse como un sistema público de edición/moderación antes de definir autenticación, autorización, límites de solicitud, validación y protección contra abuso.

## Preview y despliegue

Una preview funcional requiere la rama publicada en GitHub, un proyecto Vercel enlazado al repositorio y una `DATABASE_URL` de desarrollo/staging configurada como secreto en el entorno Preview. No uses una URL ficticia para una preview. Al momento del handoff, no había proyecto/deployment Vercel registrado para este repositorio. Un despliegue de producción requeriría una base de producción aprobada, controles de acceso y autorización explícita.

## Documentación y colaboración

- [`AGENTS.md`](AGENTS.md): instrucciones canónicas para agentes.
- [`docs/agent-context.md`](docs/agent-context.md): estado de ramas, verificaciones, pendientes y contexto de traspaso.
- [`docs/source-catalog-and-research.md`](docs/source-catalog-and-research.md): repositorios, alcances, formatos, licencias y vacíos conocidos; evita repetir el descubrimiento general.
- [`docs/arquitectura-relacional-ejes.md`](docs/arquitectura-relacional-ejes.md): decisiones del modelo relacional/taxonomías y límites de la iteración.
- [`docs/handoff-v1.2-github.md`](docs/handoff-v1.2-github.md): prompt autocontenido para migrar a un chat Code con GitHub.
- [`docs/drive-index.md`](docs/drive-index.md): mapa de archivos y carpetas del Drive compartido.

GitHub debe ser la fuente editable del código una vez publicado el trabajo. Drive es para snapshots y handoffs, no para editar en paralelo una segunda copia. Mantén `main` sin cambios directos y trabaja en una rama de versión revisada.
