# Desarrollo y mantenimiento

Gestión técnica: Ricardo Salgado con apoyo de un agente IA. No es el canal de solicitudes comunitarias; estas parten del mapa en Vercel.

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

Los despliegues Git automáticos están desactivados en `vercel.json`. Preview usa staging y sigue protegida; Production ya está publicada. Las siguientes publicaciones requieren revisión y despliegue explícito del commit aprobado, con entorno correcto y plan de recuperación. No se publica aquí una URL de preview efímera como si fuera el sitio comunitario definitivo.


## Revisión visual sin credenciales

Tras compilar, ejecuta `node --experimental-strip-types scripts/preview-local.mjs`. La Preview del puerto 3000 muestra la interfaz con datos sintéticos y la etiqueta «PREVIEW · DATOS DEMO», sin conexión a bases reales. El renderer del puerto 3101 es interno. Las pestañas y contactos se pueden revisar; no hay envío ni escritura. El fondo cartográfico depende de los proveedores y la conexión del navegador.

En Arena, iniciar con la herramienta de procesos y dejarlo activo para la comprobación humana. No confundir esta vista con producción ni cerrarla automáticamente al terminar las pruebas.
