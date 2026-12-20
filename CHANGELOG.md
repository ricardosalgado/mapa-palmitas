# Historial de desarrollo

Los hitos siguientes conservan cambios y evidencia; las secciones «En preparación» son históricas y quedan superadas por el estado publicado. Los commits y el [PR #1](https://github.com/ricardosalgado/mapa-palmitas/pull/1) conservan el proceso completo.

## Publicado — Participar desde el mapa

- Acceso Participar con Ricardo Salgado como administrador inicial/facilitador y enlaces autorizados de correo y WhatsApp. Sin envío ni almacenamiento en la aplicación, sin abrir edición.
- README, guía comunitaria y contribución simplificados: encuentros ocasionales en campo; solicitudes desde Vercel, no GitHub. Integrado mediante PR #4 y desplegado en Production; health público OK.

## Visor público operativo — aceptación del propietario

- Producción publicada en https://mapa-palmitas.vercel.app, SHA 632e634, deployment dpl_3AYj9cCf3yicq7U6NYwdvLwpVeXF READY/PROMOTED.
- Health OK, 699 objetos, 14 capas y 25 fuentes comprobados sin login. Propietario confirma funcionamiento en escritorio y Android.
- Edición sigue cerrada; staging separado y sin modificaciones para QA. Credenciales configuradas/rotadas privadamente, TLS estricto.
- Handoff/contexto/checklist consolidados; instrucciones de recuperación/importación V1.2 retiradas del flujo activo. Plan de continuación prioriza operación y después diseño de permisos temporales.
- Pendientes explícitos: prueba HTTP negativa final, política y ensayo integral de recuperación. No se crea tag/release con esta actualización documental.

## En preparación — Base de producción y carga privada

- Propietario fusiona PR #2 y crea mapa-palmitas-prod (us-west-2). Esquema inicial, reader mínimo sin contraseña y RLS preparados; tablas todavía vacías. Staging sin cambios.
- Procedimiento local cifrado para exportar cinco tablas de inventario, ensayar con rollback y aplicar solo sobre destino vacío; verifica identidades de proyecto, IDs/huellas y secuencias. No se copian aportes privados ni se pasan secretos por chat.
- 24 pruebas de unidad/política y ensayo en PostgreSQL embebido desechable pasan. No confundir con transferencia o conexión de producción completadas.

## En preparación — Contactos públicos y opción gratuita

- Propietario elige lanzamiento gratuito y aclara que los contactos de lugares/servicios son contenido útil del mapa. Se publican teléfono, dirección, web y redes mediante campos explícitos, con enlaces seguros; contacto privado del autor de un aporte permanece cerrado.
- Separar base de staging/producción es solo aislamiento operacional. No se borran contactos ni se mantiene una segunda aplicación.
- Creación inicial de proyecto gratuito requiere acción privada del propietario para no pasar contraseña por chat. Lanzamiento autorizado, pero aún no ejecutado.

## En preparación — Paneles móviles y lanzamiento público

- Panel único inferior en pantallas estrechas con alturas plegada/parcial/ampliada, arrastre, botones y Escape; mapa a ancho completo y atribución no cubierta. Escritorio mantiene paneles laterales.
- ResizeObserver para reajustar MapLibre; prueba de navegador en seis tamaños con APIs sintéticas, sin acceder a proveedores de teselas ni DB real.
- Checklist de producción separada, credenciales por entorno, respaldo/restauración y acceso anónimo final. Sin recursos nuevos ni despliegue público todavía.

## 2026-12-17 — Consolidación del piloto para main

- Propietario aprueba los textos actuales y autoriza integrar el trabajo avanzado a `main` mediante PR.
- Portada reorganizada con estado real, navegación, configuración vigente, limitaciones y separación entre integración y producción.
- Se incorporan guía de colaboración, plantillas de issues/PR y comprobaciones automáticas sin secretos.
- No se declara release estable ni se autoriza lanzamiento público, migración de staging o despliegue Production.

## 2026-12-17 — Preview funcional y minimización pública

- `dba9e7b`: OSM estándar inicial; opciones CARTO pausadas por aviso de API key. Atributos cartográficos públicos mediante lista permitida; sin borrado de datos almacenados.
- Propietario confirma conexión OK y funcionamiento en escritorio tras configurar CA oficial en Preview. Android Chrome revela sobrecarga de paneles: mejora móvil registrada, no implementada.
- 15 pruebas automáticas, typecheck y build pasan; lint tiene una advertencia preexistente. Verificación de 687 objetos GeoJSON del repositorio: campos cartográficos principales preservados. No equivale a E2E completo.

## 2026-12-17 — Consulta cerrada a edición y conexión segura

- `95be67f`, `c240fa8`: servidor de solo lectura, sin seed/backfill por HTTP; permisos mínimos de lector en staging con autorización del propietario.
- `b42f1a0`: health con categorías seguras; despliegues Git automáticos desactivados después de cancelar un despliegue dirigido a Production antes de estar listo.
- `e4759c6`: soporte de CA oficial, verificación TLS/hostname estricta y pruebas. Sin bypass TLS ni credenciales en Git.

## 2026-12-17 — Recuperación V1.2 y selección

- `0fd0fb3`: recuperación del snapshot de desarrollo entregado mediante Drive, comparado con la base remota `2a535de`.
- `9b148d7`: límites y referencias veredales excluidos del hit test temático; pruebas de selección. QA visual específico sigue documentado por separado.
- Preservados worker explícito de MapLibre, omisión de dasharray cuando no aplica e instalación idempotente de fuentes/capas.

## Base e investigación anteriores

La base `2a535de` y los snapshots de V1.1/V1.2 preceden la recuperación. Los documentos de traspaso conservan evidencia histórica; sus estados antiguos no sustituyen la portada ni las actualizaciones fechadas más recientes. Modelo y fuentes: `docs/arquitectura-relacional-ejes.md` y `docs/source-catalog-and-research.md`.

## Publicado — Información

- Un solo acceso Información reúne Participar, Datos e Investigación en pestañas. Conserva panel plegable, altura y cámara al cambiar sección, navegación por teclado y regreso al mapa.
- Barra móvil más compacta; no se añade un modal ni una capa sobre el mapa. Integrado mediante PR #6 y desplegado en Production; health OK.

## En revisión — Formulario de participación

- Sustituye enlaces personales por Nombre y Aporte obligatorios; Correo, Celular/WhatsApp y Coordenadas opcionales. Coordenadas manuales o seleccionadas sobre el mapa.
- Solo borrador en memoria: validación y revisión sin enviar/guardar. Pendiente de aceptación visual y de implementar recepción protegida; no publicado.

## En desarrollo — Acceso administrativo

- Ruta /administracion con Supabase Auth, sesión verificada por proveedor y membresía por UID configurado en servidor; sin registro público ni permisos de edición.
- Estado cerrado sin configuración y guía privada de activación en staging. No publicado ni probado con credenciales reales; formulario comunitario aún sin envío.
