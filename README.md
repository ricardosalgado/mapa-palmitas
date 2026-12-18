# Palmitas · Mapa vivo

Visor cartográfico del Corregimiento 50 — San Sebastián de Palmitas, Distrito de Medellín. Reúne capas territoriales, caminos, servicios, patrimonio, naturaleza y fuentes documentales para explorar el territorio con su procedencia y nivel de certeza.

**Estado: piloto de consulta, en desarrollo.** Conexión y visualización en escritorio confirmadas por el propietario. Preview protegida; todavía no hay lanzamiento público aprobado. Los textos actuales fueron aprobados editorialmente por el propietario el **17 de diciembre de 2026**. Esto no certifica la exactitud jurídica, privacidad exhaustiva ni verificación de campo de cada registro.

## Empieza aquí

| Si buscas… | Consulta |
|---|---|
| Qué cambió y cómo llegamos aquí | [Historial de desarrollo](CHANGELOG.md) · [PR #1](https://github.com/ricardosalgado/mapa-palmitas/pull/1) |
| Próximas mejoras y criterios de aceptación | [Backlog](docs/product-backlog.md) |
| Colaborar o reportar un problema | [Guía de contribución](CONTRIBUTING.md) |
| Arquitectura, fuentes y límites | [Modelo relacional](docs/arquitectura-relacional-ejes.md) · [Fuentes e investigación](docs/source-catalog-and-research.md) |
| Preparar la publicación pública | [Checklist](docs/public-launch-checklist.md) · [Carga y configuración privada de producción](docs/production-bootstrap.md) |
| Despliegue, acceso y operación | [Guía técnica de despliegue](docs/public-viewer-deployment.md) |
| Continuar una sesión técnica | [Contexto para agentes](docs/agent-context.md) · [AGENTS.md](AGENTS.md) |

## Qué funciona hoy

- Una sola aplicación Next.js 16 / React 19 / MapLibre GL JS 6, con PostgreSQL y Drizzle.
- Catálogo de 14 capas temáticas, búsqueda, fichas y filtros territoriales.
- Taxonomías de vocaciones, productos, modalidades y funciones de red: OR dentro de cada grupo, AND entre grupos.
- Mapas base OSM estándar, OpenTopoMap y Esri; relieve y vista 3D opcionales. CARTO queda pausado por su aviso de API key.
- Consulta de datos sin edición: el servidor bloquea todas las mutaciones, incluso las administrativas. No existe un interruptor para habilitar edición.
- Fichas con atributos cartográficos y contactos públicos del lugar o servicio (teléfono, dirección, web y redes), con enlaces seguros. No se expone el contacto privado de quien envía una propuesta, identidades internas ni atributos OSM anidados arbitrarios.

**Interfaz móvil:** paneles inferiores plegables con tirador y botones para ampliar/cerrar; el mapa conserva el ancho y su atribución. Pruebas automatizadas de distribución pasan con datos sintéticos; falta aceptación en Android real y teclado virtual.

**Limitaciones conocidas:** Los permisos temporales de taller, la edición autenticada y la deduplicación entre capas tampoco están implementados. El funcionamiento general en escritorio está confirmado, pero no equivale a completar toda la [matriz de QA de selección](docs/map-click-qa.md).

> El mapa no sustituye cartografía oficial ni certifica límites, derechos de paso, acceso, seguridad o vigencia normativa. El límite actual usa geometría comunitaria OSM y las referencias de veredas no equivalen a polígonos oficiales. Las rutas y registros por verificar mantienen su incertidumbre.

## Ejecutar localmente

Requisitos: **Node.js 22.x**, npm y PostgreSQL de desarrollo previamente provisionado. Usa `npm ci`: el lockfile está versionado.

```bash
npm ci
# Configura .env.local, ignorado por Git, sin compartir sus valores.
npm run dev
```

Variables exclusivamente del servidor:

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DBNAME?sslmode=verify-full
# Si el proveedor requiere una CA propia:
# DATABASE_CA_CERT=certificado PEM oficial del proveedor
```

Nunca uses `NEXT_PUBLIC_` para credenciales ni desactives la verificación TLS. El certificado admite PEM multilínea o saltos escapados. Abre <http://localhost:3000>.

**Las visitas no crean tablas ni cargan datos.** El esquema y los datos deben provisionarse mediante mantenimiento revisado fuera de las rutas HTTP. Consulta `supabase/migrations/` y la guía técnica antes de preparar una base nueva. `CREATE TABLE IF NOT EXISTS` no modifica columnas existentes: los cambios estructurales requieren SQL versionada y pruebas en una base desechable. No repitas seed/backfill contra el staging existente para probar la interfaz.

### Verificaciones

```bash
npm run test:policy
npm run typecheck
npm run lint
npm run build
git diff --check
```

El build necesita configuración de DB; compilar con una URL ficticia solo valida compilación, **no conexión**. Las pruebas no necesitan secretos. Lint conserva una advertencia conocida de fuentes. La comprobación HTTP local adicional es `node scripts/test-public-api.mjs` con el servidor iniciado; prueba cierres de escritura, no sustituye QA visual.

## API y seguridad de acceso

| Lectura permitida | Finalidad |
|---|---|
| `GET /api/health` | Conexión SQL; diagnóstico de fallo acotado, sin errores crudos |
| `GET /api/layers`, `/api/features` | Capas y GeoJSON filtrado |
| `GET /api/stats`, `/api/sources`, `/api/research` | Estadísticas públicas, fuentes y documentación |

POST/PATCH/DELETE, importación, sincronización, aportes y detalle crudo no son interfaces públicas de edición. Proxy y handlers cierran las mutaciones antes de consultar la DB. Los módulos históricos de mantenimiento no implican autorización para ejecutarlos.

## Cómo organizamos el desarrollo

- **`main`:** base integrada y revisada; no significa automáticamente producción ni release estable.
- **Ramas de trabajo + pull requests:** cada cambio explica alcance, pruebas y pendientes. El PR inicial conserva los commits de recuperación, correcciones y endurecimiento.
- **Issues y backlog:** problemas reproducibles y mejoras con aceptación explícita; no prometer como implementado lo que solo está diseñado.
- **Releases/tags:** reservarlos para hitos aceptados, con notas y limitaciones. Por ahora es un piloto, sin release estable declarado.
- **GitHub es la fuente del código.** Drive conserva snapshots históricos y archivos de traspaso; no se edita como otra versión paralela.

Los despliegues Git automáticos están desactivados en `vercel.json`. Preview usa staging y sigue protegida; publicar al público o desplegar Production exige una decisión separada sobre acceso, base de producción, respaldos y aprobación del propietario. No se publica aquí una URL de preview efímera como si fuera el sitio comunitario definitivo.

## Datos, atribución y licencias

Conserva procedencia, fechas, licencias e incertidumbre de cada fuente. No presupongas que todos los datos externos comparten una licencia ni que su publicación autoriza usos ilimitados. OSM y los proveedores de teselas requieren atribución y respetar sus políticas; los servidores públicos de OSM no ofrecen SLA ni descarga masiva/offline.

El [catálogo de fuentes](docs/source-catalog-and-research.md) distingue evidencias y verificaciones pendientes. Este repositorio no declara por esta actualización una licencia general nueva para el código ni relicencia datos de terceros.
