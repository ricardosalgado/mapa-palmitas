# Colaborar con Palmitas · Mapa vivo

Gracias por ayudar a mejorar el mapa. Consulta primero el [estado actual](README.md), el [backlog](docs/product-backlog.md) y las [fuentes](docs/source-catalog-and-research.md).

## Reportar problemas o proponer mejoras

Abre un issue con contexto, pasos reproducibles, resultado esperado y navegador/dispositivo. En errores del mapa indica capa, nivel de zoom aproximado y si ocurrió en móvil o escritorio. Capturas sin datos privados ayudan; nunca adjuntes credenciales, archivos `.env`, teléfonos personales ni ubicaciones sensibles. Para propuestas cartográficas incluye procedencia, fecha, licencia y grado de certeza; una ruta dibujada no certifica acceso ni seguridad.

Si detectas una exposición sensible, no publiques sus valores en un issue: avisa al administrador por un canal privado previamente acordado. No existe todavía un programa ni dirección de reporte de seguridad dedicada.

## Proponer código

1. Trabaja en una rama y abre un PR hacia `main`; no hagas cambios directos sobre ella.
2. Describe problema, alcance, riesgos, pruebas y pendientes. Separa el cambio de código de la decisión de desplegar.
3. Usa Node 22.x y `npm ci`. Ejecuta tests, typecheck, lint, build y `git diff --check`; declara explícitamente si no probaste DB o navegador.
4. No incluyas secretos ni grandes datasets generados. No alteres datos de staging o producción para depurar UI.
5. Cambios SQL: migración versionada, base desechable, revisión de impacto y rollback. No uses Drizzle Kit como atajo de despliegue.
6. Mantén atribuciones y la edición cerrada. La habilitación administrativa temporal requiere un diseño revisado, no una bandera de entorno.

Las instrucciones técnicas completas están en [AGENTS.md](AGENTS.md). Conserva las decisiones y evidencia en el PR; actualiza el changelog para hitos y el backlog para pendientes reales. Las comprobaciones automáticas sin secretos no demuestran conectividad ni QA visual.

## Integración y publicación

Recomendación para el administrador: proteger `main`, exigir PR y el check `Quality checks`, y bloquear force pushes/eliminación. Si el administrador trabaja solo, puede revisar el PR sin exigir una aprobación externa que lo bloquee. Estas protecciones son una recomendación: no se presentan como configuradas.

Conservar commits mediante merge ayuda a auditar este proceso inicial. Versiones futuras podrán usar squash por PR si se documenta esa decisión. Un tag/release debe corresponder a un hito aceptado, nunca etiquetar automáticamente cada push. La licencia general del código sigue pendiente de una decisión expresa del propietario.
