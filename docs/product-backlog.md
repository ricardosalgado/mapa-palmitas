# Plan de continuación

## Punto de partida

Visor público operativo; aceptación general del propietario en escritorio y Android. Una aplicación, bases staging/producción aisladas. Edición cerrada. Este plan no autoriza automáticamente cambios de datos, permisos, esquema ni contratación.

## P0 — Consolidar operación (siguiente hito recomendado)

- Completar pruebas HTTP negativas en dominio final, con solicitudes vacías y revisión previa de que el bloqueo ocurre antes de cualquier escritura. Evidencia: método/ruta/código esperado 403, sin payloads privados. El verificador check-public-release.mjs está revisado y requiere confirmación explícita para el dominio final; su ejecución remota sigue pendiente.
- Definir responsable, almacenamiento privado, frecuencia y retención de respaldos; ensayar recuperación en base desechable. Aceptación: procedimiento reproducible, conteos/relaciones verificados y tiempos registrados; no tocar staging ni prometer recuperación completa por tener un snapshot parcial.
- Checklist de release y observación de health/errores/consumo gratuito. Revisar dependencias moderadas/deprecadas por separado, sin upgrades forzados; validar compatibilidad y CI.
- Decisiones del propietario: licencia del código y política de tags/releases. No requieren duplicar app ni datos.

## P1 — Diseñar participación autorizada (antes de programarla)

Propuesta: identidad autenticada para administración/moderación; invitaciones de taller temporales o permisos online de un uso, con alcance explícito, caducidad y revocación. Comparar opciones gratuitas y fricción comunitaria antes de elegir proveedor.

Entregables de diseño: roles y acciones, ciclo de invitación, uso único atómico, controles de abuso, consentimiento de publicación, auditoría sin secretos, colas de moderación, protección CSRF y validación server-side. Distinguir contacto público del lugar y contacto privado del remitente.

Aceptación de implementación futura: negar por defecto; probar anónimo, expirado, revocado, fuera de alcance y reutilización concurrente; solo propuestas autorizadas, sin publicación directa; moderación autenticada; impedir privilegios amplios de runtime. Hasta entonces ninguna bandera/env puede habilitar edición.

## P2 — Calidad de datos y modelo territorial

- Correcciones con procedencia, fecha, licencia y nivel de certeza; no tratar las 7 filas por verificar como verificadas en campo. Conservar contactos públicos útiles y revisar texto libre sin redacción indiscriminada.
- Diseñar identidad canónica/membresías para deduplicación entre capas. Primero diagnóstico y plan de migración reversible; no borrar duplicados automáticamente.
- Relaciones documentales entre instrumentos/versiones/iniciativas y entidades, con evidencia. No inventar geometrías ni restricciones legales.
- Editor de líneas/polígonos solo tras P1; actualmente la corrección interactiva de geometría es de puntos y las demás geometrías se preservan.

## P3 — Evolución de experiencia

Accesibilidad y usabilidad con comunidad, fichas/contactos y filtros según problemas observados. Mantener mapa visible, paneles plegables/arrastrables, atribución, teclado y selección sin saltos en espacio vacío. Usar mocks para regresión y aceptación real proporcional al cambio.

## Secuencia propuesta

Cerrar P0 en un PR acotado; acordar diseño P1 en documento/ADR separado; implementar P1 por entregas probadas y revisadas. P2/P3 pueden avanzar como diseño o curación aprobada sin reabrir permisos de edición. Ningún plazo ni coste está comprometido.

## Preparado para el siguiente paso

La [guía comunitaria](community-pilot.md) permite iniciar sesiones de exploración sin cuentas ni edición. El [diseño de invitaciones](community-access-design.md) está propuesto, no implementado. El [runbook](operations-runbook.md) incluye el nuevo verificador de publicación con confirmación explícita; sus pruebas sintéticas pasan, pero su ejecución real contra Production y el ensayo de restauración siguen pendientes.

## Decisiones confirmadas para comunidad

Ricardo Salgado es administrador inicial y facilitador. Encuentros ocasionales en campo, sin fecha/lugar fijos. Solicitudes desde el mapa en Vercel mediante Participar; seguimiento por sus canales publicados. GitHub no es canal comunitario ni convocatoria de mantenedores. La primera versión del panel abre correo/WhatsApp externos, no almacena aportes. Captura dentro del mapa e invitaciones temporales siguen como fase posterior.

## Avance actual de participación autorizada

Primera política pura de invitaciones implementada y probada (vigencia, revocación, cupo y alcance), sin conectar a rutas ni habilitar permisos. No consume usos ni resuelve concurrencia. Próximo corte: identidad administrativa con proveedor establecido, membresía de administrador asignada por servidor (nunca por email o metadata enviada por cliente), sesión revocable y pruebas de acceso. Después: persistencia transaccional y moderación. Revisar recuperación antes de habilitar captura real.
