# Carga inicial y conexión de producción (operación privada)

## Lo preparado y comprobado

- PR #2 integrado por el propietario: merge `0320c656a91721274bde83a7be46d96ec6476cf8`.
- Producción: `mapa-palmitas-prod`, ref `tmwrangjwjoyreuevmfq`, región **us-west-2**, PostgreSQL 17.12, saludable. La región real difiere de staging (us-east-2): usar SIEMPRE el host del dashboard de producción, no copiar el pooler de staging.
- Preflight encontró `public` vacío y ningún rol `palmitas_viewer`.
- Se aplicó el esquema inicial versionado de `supabase/migrations/20261216173649_init_palmitas_v11_schema.sql` mediante create_migration (mismo esquema; nombres calificados en public). El listado posterior confirmó versión remota `20261218003843` (nombre `init_palmitas_v11_schema`); es la misma definición inicial del repositorio, no un cambio adicional de estructura. No reproducirla a ciegas.
- Se aplicó `supabase/operations/20261217_production_viewer_permissions.sql`: lector mínimo, sin contraseña ni membresías elevadas; SELECT en cinco tablas y solo layer_id/estado de contributions. RLS habilitado en las ocho tablas, políticas SELECT solo del reader en seis. No cambios en staging.
- Auditoría real de catálogos: reader sin INSERT ni elevación/bypass RLS; anon/authenticated sin SELECT; contacto de contributions ilegible al reader; password_set=false. Esto no demuestra login SQL ni conexión de Vercel.
- **Aún falta:** carga de filas, contraseña del reader, credenciales Production, ensayo de conexión y apertura pública. No afirmar que el mapa está publicado.

## 1. Cargar los datos desde tu equipo

Las conexiones sensibles se configuran en tu equipo, nunca en chat, issues, capturas o argumentos de comandos. Usa Node 22.x y `npm ci` sobre una copia actualizada del código que incluya `scripts/bootstrap-production.mjs`.

El script solo exporta layers, features, sources, taxonomy_terms y feature_taxonomies. Conserva datos originales, teléfonos/direcciones/redes y IDs; no redacta features. No copia aportes privados/de demostración, actividades, importaciones, roles ni contraseñas. Staging se consulta en una transacción REPEATABLE READ READ ONLY. No ejecuta seed/backfill ni DDL.

Crea una carpeta privada **fuera del repositorio**, preferiblemente en un disco cifrado. Crea `.env.bootstrap.local` en la raíz del proyecto (ignorado por Git):

```dotenv
# Rellena los valores reales SOLO en tu editor local. No envíes este archivo.
SOURCE_DATABASE_URL="URI privada del reader de STAGING; sslmode=verify-full"
SOURCE_DATABASE_CA_CERT="PEM oficial de staging con saltos escapados \\n"
TARGET_DATABASE_URL="URI administrativa privada de PRODUCCIÓN; sslmode=verify-full"
TARGET_DATABASE_CA_CERT="PEM oficial de producción con saltos escapados \\n"
SNAPSHOT_FILE="ruta absoluta a una carpeta privada FUERA del repo/inventario-inicial.enc"
SNAPSHOT_PASSPHRASE="frase aleatoria privada de al menos 20 caracteres"
```

- Las URI son las conexiones PostgreSQL de Connect, no la URL HTTPS del proyecto ni la anon/service-role key. Para pooler, el usuario termina en `.REF_DEL_PROYECTO`; respeta el host y región del dashboard. URL-encode la contraseña si corresponde.
- Origen debe identificar `zxteiygwyzbywxurnmbz`. Usa su reader existente (ya puede leer las cinco tablas). No cambies sus permisos.
- Destino debe identificar `tmwrangjwjoyreuevmfq`. Para la carga inicial usa la cuenta administrativa solo en tu equipo, **nunca en Vercel**; un reader no puede insertar. Si se necesita descargar CA, usar SSL configuration del proyecto correcto; no desactivar TLS.
- `SNAPSHOT_FILE` debe apuntar a un archivo NUEVO, no a uno existente. La carpeta padre debe existir y no ser un enlace hacia el repo. En Windows usa una ruta absoluta válida para Node.
- Guarda la frase en un gestor privado: perderla impide recuperar la copia. No conservar frase y copia juntas en una carpeta compartida.

Ejecuta, en orden:

```bash
node --experimental-strip-types scripts/bootstrap-production.mjs export
node --experimental-strip-types scripts/bootstrap-production.mjs check
node --experimental-strip-types scripts/bootstrap-production.mjs apply
```

`export` crea un snapshot cifrado AES-256-GCM con clave derivada por scrypt, archivo exclusivo y modo 0600 cuando el sistema lo permite. Solo imprime conteos, no filas ni credenciales. Incluye huellas SHA256 por tabla. **Es una copia del inventario seleccionado, no un backup completo de todo Supabase.**

`check` bloquea temporalmente las ocho tablas de destino, exige que estén vacías, carga en orden de FKs, verifica huellas fila por fila y hace ROLLBACK sin tocar secuencias. Es un ensayo transaccional de esta carga, no un simulacro completo de recuperación de infraestructura.

`apply` repite las validaciones, ajusta secuencias después de comprobar todos los datos y hace COMMIT. Rechaza un destino no vacío: no trunca, borra ni reemplaza registros. Las secuencias PostgreSQL no son transaccionales; si hay un fallo de red al final, verificar el estado por conector antes de reintentar. No asumir rollback tras un COMMIT de resultado incierto.

Comparte solo el resultado de éxito y los conteos, nunca el archivo, la frase ni URI. Si falla, el script suprime errores crudos para no filtrar valores; informa qué etapa falló y revisaremos el estado. Cuando termine, elimina la URI administrativa del archivo local y conserva solo las configuraciones privadas necesarias. No subas nada a Git.

### Evidencia del procedimiento

24 tests de política/unidad pasan, incluidos cifrado/tamper, identidad de proyectos, exclusión de tablas privadas, rollback, integridad, secuencias y rechazo de destino no vacío. Además, export/check/apply se ensayaron en dos PostgreSQL embebidos desechables (PGlite) con el DDL real, geometría/contacto sintéticos y FK: huellas coinciden, check revierte filas y apply conserva datos/ajusta secuencias. No se ha ejecutado aún con credenciales reales ni contra la producción remota. El servidor Supabase real sí aceptó el DDL y se auditaron sus permisos.

## 2. Preparar el reader y Vercel (privadamente)

En producción asigna una contraseña aleatoria al rol `palmitas_viewer` mediante el dashboard de roles o el SQL Editor privado. Si usas SQL, ejecuta allí `ALTER ROLE palmitas_viewer WITH PASSWORD 'VALOR_GENERADO_PRIVADAMENTE';` sustituyendo el marcador solo en tu dashboard. No pedir al agente que la imprima, copie o guarde. Mantener límites y permisos del rol.

En Vercel → proyecto **mapa-palmitas** → Settings → Environment Variables:

- `DATABASE_URL`: conexión de producción del **reader** (para pooler, usuario `palmitas_viewer.tmwrangjwjoyreuevmfq`), `sslmode=verify-full`, tipo Sensitive, **Production solamente**.
- `DATABASE_CA_CERT`: PEM oficial de producción, tipo Sensitive, **Production solamente**.

No cambies las variables Preview de staging, no uses usuario postgres en runtime, no publiques valores con NEXT_PUBLIC y no expongas una key de Supabase. Confirma solo que las variables están guardadas. El agente puede comprobar nombres/entornos sin descifrarlas y ejecutar el despliegue explícito del commit de main aprobado.

## 3. Abrir el sitio después de validar Production

El conector Vercel no expone Deployment Protection. En dashboard, permitir acceso anónimo al dominio de Production manteniendo protegidas las previews (selección de protección estándar apropiada según las opciones de tu cuenta; no apagar toda la protección). No es necesario comprar dominio. URL asignada: `https://mapa-palmitas.vercel.app`.

No presentar la URL como publicada hasta verificar en incógnito health OK, datos, fichas/contactos, paneles, ausencia de escritura y acceso sin login. Ver `public-launch-checklist.md`. No activar edición: los permisos comunitarios temporales siguen como desarrollo futuro.

## Respaldos gratuitos y recuperación

Conservar el snapshot inicial cifrado fuera del repo y una copia privada independiente. Antes de futuras actualizaciones de datos se debe exportar producción mediante un procedimiento de backup que se prepare/revise para ese alcance; este script tiene origen staging fijo y no se debe usar como si fuera backup diario de producción. No asumir que Free incluye backups automáticos o retención garantizada.

Para volver a desplegar código no se restauran datos. Para un fallo de DB futura se necesita base desechable/nueva, esquema y ACL revisados, restauración de una copia verificada y validación de conexiones. No desactivar a ciegas los guards del script ni restaurar sobre staging para ensayar. Registrar responsable/retención y resultado del ensayo real antes de actualizaciones comunitarias: el mecanismo cifrado inicial no prueba por sí solo recuperación operacional completa.
