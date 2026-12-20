# Acceso del administrador — activación privada

## Estado de esta entrega

Implementado el acceso `/administracion` con Supabase Auth y librerías oficiales. Verifica el usuario con el proveedor y compara su ID con el administrador configurado en servidor; no confía en el correo ni en roles enviados por el navegador. Cookies HttpOnly, Secure en producción y SameSite=Lax; renovación limitada a rutas de administración. Next Server Actions mantiene sus comprobaciones de origen.

**No está activado ni publicado todavía.** Sin configuración se muestra un aviso y no se ofrece login. No hay alta pública, bandeja de aportes, lectura de datos privados ni edición. El formulario comunitario continúa como borrador sin envío. Pruebas locales no equivalen a login real.

## Acción privada de Ricardo antes de activar

Usa el dashboard del proyecto correcto; nunca compartas contraseñas o claves en chat, issues, capturas o Git.

1. En Supabase Auth de **staging** (`zxteiygwyzbywxurnmbz`), crea tu usuario inicial desde el dashboard y confirma su correo según las opciones del proveedor. Usa una contraseña fuerte y única guardada en tu gestor. No uses la contraseña de PostgreSQL.
2. Conserva deshabilitado el registro público para esta fase. Revisa las protecciones/rate limits de Auth antes de exponer el login. No hay MFA ni CAPTCHA integrados en esta entrega; no se promete protección antispam completa. Si el proveedor exige configuración adicional o pago, detener y revisar, sin contratar.
3. Copia privadamente el **User UID** del usuario confirmado y la clave **publishable** (`sb_publishable_…`) de ese proyecto. Nunca usar `service_role`, `sb_secret_…` ni la contraseña de DB como clave Auth.
4. Configura en Vercel **Preview**, sin cambiar Production ni DATABASE_URL/CA:

```text
SUPABASE_AUTH_URL=https://zxteiygwyzbywxurnmbz.supabase.co
SUPABASE_AUTH_PUBLISHABLE_KEY=clave publishable del proyecto staging
PALMITAS_ADMIN_USER_ID=UID del usuario Auth de staging
```

Aunque la publishable key no es un secreto administrativo, conservar estos valores del servidor en el gestor de entorno, no en chat. No requieren NEXT_PUBLIC. Las claves secretas elevadas son rechazadas por configuración. Para pruebas locales autorizadas usa un archivo `.env.local` ignorado por Git y un servidor de desarrollo, no el visor demo.

5. Confirmar únicamente **«usuario de staging creado y variables Preview configuradas»**. El agente podrá preparar el despliegue Preview protegido. La Preview demo de Arena deshabilita Auth deliberadamente y no probará tus credenciales.

No crear ni asignar roles SQL para esto. El ID en servidor limita al único administrador inicial; no da privilegios de escritura sobre tablas. No basta añadir una bandera a un usuario o igualar su correo.

## Aceptación antes de Production

En Preview: usuario correcto accede; contraseña incorrecta, usuario no autorizado y sesión ausente/revocada no obtienen acceso; logout elimina sesión local; refresh y cookies correctos; sin secretos en UI/respuestas/logs. La autorización debe comprobarse en cada futura operación privada, no solo en la página. Comprobar límites de intentos del proveedor y cerrar cualquier configuración insegura antes de publicación.

Luego repetir la creación/configuración privada para producción (`tmwrangjwjoyreuevmfq`) con su UID/clave propios y variables **Production** separadas, y autorizar el despliegue. El código rechaza mezclar proyecto de staging y entorno Vercel Production, o viceversa.

## Límites actuales

- Es autenticación inicial y comprobación de membresía, no moderación operativa.
- No añade permisos de consulta privada al reader ni cambia ACL/RLS.
- Formularios de contribución, almacenamiento privado, rate limit compartido, consumo transaccional de invitaciones y recuperación comprobada son el siguiente corte, aún no disponibles.
- No se probó login contra Supabase real ni revocación real en esta entrega: requieren la configuración privada anterior. No usar datos reales de aportantes para ensayos.
