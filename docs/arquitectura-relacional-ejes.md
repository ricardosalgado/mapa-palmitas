# Arquitectura relacional por ejes territoriales — Palmitas

**Registro de decisión:** arquitectura implementada originalmente en V1.1 · **Última revisión:** 16 de diciembre de 2026  
**Rama de trabajo actual (en esta copia local):** `release/v1.2`, basada en `2a535de`; contiene cambios V1.1 y V1.2 sin commit/push. El nombre `feat/ejes-territoriales-y-gobernanza` es histórico, no una rama que deba recrearse.  
**Estado:** las decisiones de taxonomía siguen vigentes; las correcciones de renderizado y el nuevo comportamiento de clic vacío están registrados en `docs/agent-context.md` y `docs/handoff-v1.2-github.md`. Ver también `docs/source-catalog-and-research.md` para procedencia y cautelas de las fuentes.

## 1. Inspección del repositorio

El proyecto parte de Next.js 16, React 19, MapLibre GL JS, Drizzle ORM y PostgreSQL. El mapa se alimenta por API desde `features` y `layers`; cada fila espacial ya tiene un `features.id`, una geometría GeoJSON en JSONB y un `layer_id` obligatorio. `properties` conserva las etiquetas de origen y la API convierte las filas a GeoJSON.

La implementación existente permite capas independientes, pero no ofrece clasificación transversal: una finca con varios usos o una ruta con más de una modalidad no tiene un vocabulario común ni filtros compartidos. Se conservó el contrato existente de `layer_id` para no romper capas, importadores, paneles ni datos guardados.

## 2. Decisión de la primera iteración

- La **fila de `features` sigue siendo la entidad espacial**. No se crea una fila ni geometría nueva por vocación, actividad o modalidad.
- `layers` sigue siendo la colección heredada/principal de presentación. No se finge todavía una relación de pertenencia a múltiples capas; si en una etapa posterior se necesita que un mismo feature aparezca al activar colecciones distintas, se incorporará una tabla de vistas/membresías y se rediseñará la fuente de MapLibre para deduplicar por `feature_id`.
- Las clasificaciones transversales se normalizan mediante un vocabulario controlado y una relación muchos-a-muchos. La API las expone también como arrays en `properties` GeoJSON para que los clientes y exportaciones puedan consumirlas.
- El catálogo de instrumentos de planeación se presenta como **registro documental editorial**, con estado y advertencias. Aún no se vincula automáticamente a geometrías ni representa determinantes jurídicos.

## 3. Esquema añadido

### `taxonomy_terms`

| Campo | Uso |
|---|---|
| `id` | Clave interna del término. |
| `esquema` | `vocation`, `product`, `modality` o `network_function`. |
| `codigo` | Código estable sin espacios ni tildes, p. ej. `agroturismo`. |
| `etiqueta`, `descripcion` | Texto visible y definición del término. |
| `orden`, `activo` | Presentación y administración del vocabulario. |

Índice único: (`esquema`, `codigo`).

### `feature_taxonomies`

| Campo | Uso |
|---|---|
| `feature_id` | Referencia a `features.id`; al borrar la entidad, se borran sus relaciones. |
| `term_id` | Referencia al término controlado. |
| `origen` | `inferido`, `importado`, `comunidad`, `editor` o `moderado`, según el flujo. |
| `estado_verificacion` | Estado de verificación de esa clasificación; distinto del estado general del feature. |

Índice único: (`feature_id`, `term_id`). Índice adicional por `term_id` para filtros.

La migración en `src/db/migrate.ts` es idempotente. `ensureSeeded()` crea el catálogo y ejecuta un backfill conservador y **aditivo**: no altera geometrías, IDs, capas ni elimina relaciones curatoriales que no estén reflejadas en JSONB. Las importaciones reemplazan solo asignaciones automáticas obsoletas (`importado`/`inferido`) y preservan las curatoriales, comunitarias o moderadas. La selección de relaciones se hace en transacción.

## 4. Vocabulario inicial

Los códigos y etiquetas viven en `src/lib/taxonomy.ts`. Son un vocabulario inicial de la aplicación, no una afirmación de que cada actividad esté presente o autorizada en Palmitas.

- **Vocaciones y experiencias:** producción campesina, agroturismo, gastronomía, hospedaje/posada, cultura/memoria, recreación, avistamiento de naturaleza, comercialización campesina, transformación agroalimentaria, educación ambiental y apicultura.
- **Productos y cadenas:** café, caña/panela, frutas, hortalizas, ganadería, miel/productos apícolas.
- **Modalidades:** caminata suave, trekking, trail running, ciclomontañismo y cabalgata.
- **Función de red:** conectividad veredal, movilidad de carga, acceso a equipamientos y camino patrimonial.

La clasificación automática es deliberadamente acotada: por ejemplo, un `landuse=farmyard` se marca como producción campesina, pero **no** prueba que la finca ofrezca agroturismo. Una línea de camino no se etiqueta automáticamente como trekking, trail running ni ciclismo. La interfaz advierte que la publicación de una ruta tampoco equivale a un derecho de paso.

## 5. API y reglas de filtrado

`GET /api/features` admite:

- `vereda`
- `vocaciones` (CSV de códigos)
- `productos`
- `modalidades`
- `funciones_red`
- `q` para búsqueda textual

Las opciones seleccionadas dentro de un mismo grupo se combinan con **OR**; los grupos distintos, con **AND**. Las capas se siguen activando/desactivando por separado. Cuando se seleccionan ejes, el servidor entrega solo los features que coinciden y agrega sus códigos normalizados a las propiedades GeoJSON. La ficha muestra los términos con sus etiquetas en español.

Los nuevos aportes e importaciones que envíen arrays de taxonomías se normalizan contra el catálogo; los códigos desconocidos no se publican como filtros nuevos. El catálogo y la API conservan los arrays en el formato: `vocaciones`, `productos`, `modalidades`, `funciones_red`.

Las propuestas de corrección guardan `feature_id` como referencia primaria; la aprobación actualiza ese registro en vez de crear otro pin, aun cuando no tenga `osm_id`. También conserva el tipo de geometría original de rutas y polígonos en el formulario vigente; editar geometrías lineales de forma interactiva requiere un editor específico y sigue pendiente.

## 6. Gobernanza y fuentes

La pestaña **Investigación → Planeación** usa `PLANNING_INSTRUMENTS` en `src/lib/catalog.ts`. Distingue el POT 80/2026 adoptado del POT 48/2014 histórico; muestra por separado la versión aprobada del POMCA Aurra (acto/cartografía por verificar) y su proceso de ajuste; y separa la política de turismo adoptada de la nueva formulación. También incluye PDD 2024–2027, prioridades/Programa de Ejecución de Palmitas 2024–2027, PDL 2028–2039 en formulación y DRC con verificación pendiente.

Cada registro incluye autoridad, periodo, fecha/fuente consultada, alcance y nota de cautela. El estado se separa entre adoptado/publicado, periodo de ejecución, formulación, vigencia por verificar o revisión/ajuste. El panel no convierte por sí mismo un plan o polígono en permiso, prohibición o inversión asignada. Los vínculos espaciales tipados (`prioriza`, `financia`, `protege`, `condiciona`, `monitorea`) requieren una siguiente etapa y validación documental/geográfica.

## 7. Archivos modificados en esta iteración

- `src/lib/taxonomy.ts`: vocabulario, normalización y clasificación conservadora.
- `src/db/schema.ts`, `src/db/migrate.ts`, `src/db/taxonomies.ts`, `src/db/seed.ts`: esquema, DDL idempotente, sincronización y backfill.
- `src/app/api/features/route.ts`, `src/app/api/features/[id]/route.ts`, `src/app/api/import/route.ts`, `src/app/api/admin/sync/route.ts`, `src/app/api/contributions/route.ts`, `src/app/api/contributions/[id]/route.ts`: lectura, filtros, escritura e importación de términos normalizados; la moderación corrige por `feature_id` para evitar crear duplicados.
- `src/lib/server-api.ts`, `src/lib/client.ts`: serialización y tipos GeoJSON.
- `src/components/map-app.tsx`, `src/components/panels.tsx`: filtros transversales, clasificación de aportes, ficha de detalle y pestaña documental de planeación.
- `src/lib/catalog.ts`, `README.md`: arquitectura visible y documentación.

## 8. Verificaciones y siguientes pasos

### Verificaciones registradas

- V1.1: `npm run typecheck` pasó; `npm run lint` pasó con un warning preexistente en `src/app/layout.tsx:30`; `npm run build` pasó con una `DATABASE_URL` ficticia de compilación; las pruebas dirigidas cubrieron inferencia conservadora, códigos desconocidos y estados históricos/adoptados/en formulación.
- Auditoría documental V1.2 (2026-12-16): `npm run typecheck` pasó; `npm run lint` pasó con la advertencia de fuente preexistente; `git diff --check` pasó tras los últimos cambios. El build V1.2 previamente registrado pasó con URL ficticia y no valida DB.
- Supabase de desarrollo/staging aceptó la migración `20261216173649_init_palmitas_v11_schema`; se verificaron las ocho tablas. El propietario confirmó después que su app local completó seed/backfill y que `/api/layers`, `/api/features`, `/api/contributions`, `/api/stats` y `/api/sources` devolvieron HTTP 200. No repetir seed/backfill solo para probar el render.
- V1.2: typecheck pasó; lint pasó con el mismo warning de fuente; build de Next.js 16.4.6/Turbopack pasó con una URL de DB ficticia (no prueba conectividad). Los workers de desarrollo y producción local se sirvieron con HTTP 200. En este workspace no hubo E2E real de navegador.
- La interacción visual reportada por el propietario está pendiente: un clic en un espacio aparentemente vacío dentro del corregimiento provoca autoenfoque/zoom hacia un punto del límite de La Suiza. Resultado esperado: no mover la cámara; limpiar la selección activa si existe; mantener límites, veredas y coloración. La hipótesis de implementación es que `queryRenderedFeatures` está incluyendo un polígono de referencia (`:fill`) y que `openFeature()` enfoca la primera coordenada; el próximo agente debe reproducirlo y confirmar el hit real antes de cambiar el handler. Ver `docs/handoff-v1.2-github.md`.
- No afirmar que la rama ya está publicada. La copia local `release/v1.2` está basada en `2a535de`; al momento del handoff no hay commit/push y el remoto solo muestra `main`.

### Pendientes de arquitectura/producto

1. Diseñar la deduplicación entre capas mediante identidad canónica y membresías/vistas compartidas. `features.layer_id` sigue obligatorio y `source_key` es único solo dentro de una capa.
2. Corregir y probar el comportamiento de clic vacío y selección en navegador sin alterar la geometría/simbología de límites y veredas.
3. Obtener/validar vectores oficiales de límites veredales; no vectorizar el PDF y presentarlo como fuente oficial sin autorización y trazabilidad.
4. Normalizar instrumentos, versiones, fuentes e iniciativas y crear relaciones espaciales tipadas solo tras verificar actos, vigencia, licencias y anexos cartográficos.
5. Verificar anexos cartográficos definitivos del POT 80/2026, delimitación DRC y POMCA Aurra antes de dibujar determinantes como vigentes.
6. Establecer autenticación/autorización y controles de abuso antes de exponer endpoints de escritura/moderación.
7. Probar futuras migraciones SQL en una base desechable vacía y en una copia de datos existentes; `CREATE TABLE IF NOT EXISTS` no migra columnas existentes.

Las referencias de repositorios, sus licencias/formatos y los vacíos conocidos están consolidados en `docs/source-catalog-and-research.md`. No repetir la búsqueda general de fuentes; hacer verificaciones web puntuales solo cuando falte un ID, licencia, versión o geometría que sea necesario para la tarea.

### Fuentes oficiales de referencia

- [Gaceta Oficial 6002 (Acuerdo 80 de 2026)](https://www.medellin.gov.co/statements/innovaciondigital/gacetas/consulta-publica/6002)
- [POT: sanción del Acuerdo 80 de 2026](https://www.medellin.gov.co/es/sala-de-prensa/noticias/el-alcalde-federico-gutierrez-sanciono-el-acuerdo-que-adopta-la-revision-de-mediano-plazo-del-pot-de-medellin/)
- [Acuerdo 48 de 2014 (Normograma oficial)](https://www.medellin.gov.co/normograma/docs/astrea/docs/a_conmed_0048_2014.htm)
- [Planeación Local y Presupuesto Participativo](https://www.medellin.gov.co/es/secretaria-participacion-ciudadana/planeacion-local-y-presupuesto-participativo/planea/)
- [Formulación PDL 2028–2039](https://www.medellin.gov.co/es/sala-de-prensa/noticias/pdl-vuelve-al-territorio-para-construir-soluciones-con-la-gente-y-para-la-gente-de-medellin/)
- [Distrito Rural Campesino](https://www.medellin.gov.co/es/corregimientos/comer-conexion-medellin-rural/gestiona-tu-ruralidad/distrito-rural-campesino/)
- [Gestión integral del recurso hídrico — Corantioquia](https://www.corantioquia.gov.co/gestion-integral-recurso-hidrico/)
- [Política de Turismo adoptada (Acuerdos 020/2015 y 054/2017)](https://www.medellin.gov.co/es/secretaria-de-turismo-y-entretenimiento/)
- [Proceso de actualización de la Política de Turismo](https://www.medellin.gov.co/es/sala-de-prensa/noticias/la-ruta-de-la-innovacion-publica-asi-se-construye-la-politica-publica-de-turismo-de-medellin/)
- [Declaratoria de revisión/ajuste del POMCA Aurra](https://www.corantioquia.gov.co/wp-content/uploads/2022/01/CADCENT_20141205_05062471.pdf)
