# Lanzamiento público — plan operativo

## Estado al 2026-12-17

El propietario solicita preparar el lanzamiento y resolver paneles móviles; confirma que protegió main. Textos vigentes aprobados. **Sitio aún no publicado al público en esta etapa.** No confundir permiso para preparar el lanzamiento con disponibilidad comprobada.

Inspección puntual, sin secretos: solo existe Supabase staging `zxteiygwyzbywxurnmbz`, saludable; Vercel `mapa-palmitas` tiene DATABASE_URL y DATABASE_CA_CERT en Preview, no Production. Dominio asignado y verificado: `mapa-palmitas.vercel.app`. SSO actual: `all_except_custom_domains`; no desactivar globalmente sin mantener Preview protegida. El conector disponible no permite ajustar Deployment Protection ni gestionar backups/restores.

## Decisión del propietario y acción inmediata

El propietario elige opción gratuita y autoriza avanzar hacia publicación. Los teléfonos, direcciones y enlaces de lugares/servicios de fuentes públicas son parte del propósito del mapa; no se duplicará la base para redacciones. Separar staging de producción es una protección operacional, no una segunda aplicación ni un filtro editorial.

**Acción inmediata del propietario:** crear `mapa-palmitas-prod` en la misma organización, región us-east-2, solo si el dashboard confirma plan gratuito/sin cobros. Generar/guardar contraseña en gestor privado. El conector create_project exige db_pass como argumento, sin canal secreto separado: no pasar esa contraseña por el chat. Confirmar únicamente nombre/ref. Si hay límite o cobro, detenerse; no cambiar a Pro ni crear otra organización para eludir restricciones.

No hacen falta permisos ampliados para esta fase. Tras crear el proyecto se puede revisar/provisionar por conector. El secreto del reader se configura privadamente en el dashboard; no usar postgres como usuario runtime ni copiar DATABASE_URL de staging.

## Parámetros de la opción gratuita

1. **Base separada:** nuevo proyecto gratuito de producción, sin transformar staging. No se contrata Pro ni branching de pago. Respaldo externo manual; verificar límites y posibles pausas en el dashboard. No prometer backups automáticos, retención del proveedor, recuperación puntual o SLA.
2. **Datos iniciales:** El alcance de carga propuesto es copiar las tablas de consulta desde staging (layers, features, sources, taxonomy_terms, feature_taxonomies) con identificadores y relaciones intactos. Preservar teléfonos, direcciones y enlaces públicos de features. Excluir aportes de demostración/pendientes, el contacto privado de sus autores, actividades e importaciones. La nueva tabla contributions puede quedar vacía porque las consultas actuales agregan sus estados. Ningún seed/backfill debe sustituir esa copia ni alterar staging.
3. **Recuperación:** responsable, ubicación privada del respaldo, frecuencia y retención. Propuesta inicial a aprobar: copia cifrada antes de cada actualización, conservación de las últimas 7 copias y recuperación ensayada en una base desechable; esto no es una política ya operativa. No guardar dumps en Git/Drive público ni enviarlos al chat.
4. **URL:** usar inicialmente el dominio Vercel ya asignado, sin comprar dominio; un dominio propio es opcional.

## Preparación técnica (después de decidir)

- [ ] Crear base nueva por dashboard con contraseña generada/guardada en gestor privado; nunca pegarla en chat.
- [ ] Revisar/aplicar SQL versionada a base NUEVA; no reproducir sin revisión operaciones marcadas ya aplicadas a staging.
- [ ] Revisar/exportar en privado el subconjunto de consulta y cargarlo en nueva base con un procedimiento transaccional probado. Mantener IDs/FKs y secuencias correctos. No copiar roles de postgres ni permisos amplios.
- [ ] Crear reader de producción con mínimo privilegio, SELECT solo necesario y TLS estricto; revisar exposición Data API/RLS/roles anon/authenticated. Edición de app permanece incondicionalmente bloqueada.
- [ ] Verificar conteos por tabla/capa/estado y relaciones frente a snapshot aprobado. No equivaler conteos a revisión de privacidad.
- [ ] Ejecutar respaldo y restaurarlo en base desechable; registrar fecha, alcance, resultado y responsable sin secretos.
- [ ] Propietario configura DATABASE_URL del reader y CA oficial como Sensitive, Production ONLY, en el MISMO proyecto Vercel. Preview conserva staging. No copiar secretos Preview a Production.
- [ ] CI y QA de paneles móviles aceptados; integrar PR revisado a main protegido.

## Corte de publicación

- [ ] Desplegar explícitamente el commit integrado a Production; no activar autodeploy por accidente. Comprobar SHA, runtime Node 22.x según package.json (dashboard reportó 26.x; los anteriores builds usaron 22.x) y entorno de conexión.
- [ ] Ajustar Deployment Protection en dashboard: dominio público de Production sin login; Preview sigue protegida. No abrir el staging al público.
- [ ] Prueba en incógnito sin sesión Vercel: dominio asignado → HTTP 200; health `{"ok":true}`; capas/features/fuentes responden correctamente. Verificar contactos públicos útiles y ausencia de contactos privados de aportantes/atributos excluidos y de errores SQL crudos.
- [ ] Ejecutar pruebas de negación HTTP contra dominio final (solo solicitudes prohibidas de prueba, sin datos), además de confirmar que no se ejecutan consultas mutadoras.
- [ ] QA Android real + escritorio: mapa base/cambio, filtros, capas, ficha, arrastre/botones, orientación, teclado virtual, atribución, worker, clic vacío y geometrías de referencia.
- [ ] Revisar límites de proveedor de teselas, DB y Vercel para el público esperado. OSM no tiene SLA; nada de scraping/offline masivo.
- [ ] Actualizar README con URL final y fecha comprobada; release/tag solo al aceptar el hito.

## Observación y recuperación

Durante el primer día, administrador revisa health, errores HTTP y consumo de DB/Vercel sin registrar secretos. Antes de una campaña de difusión confirmar capacidad. Registrar cada actualización de datos como operación separada del despliegue de código.

Si falla el código: volver al último despliegue de Production verificado mediante dashboard; no promover una Preview con credenciales de staging. En el primer lanzamiento aún no hay un Production anterior bueno: mantener/restablecer protección de acceso si hay fallos y corregir antes de difundir. Si falla la DB: mantener cerrado el acceso y restaurar con el procedimiento previamente ensayado, nunca restaurar sobre staging ni improvisar una operación destructiva. El respaldo por sí solo no constituye un plan de recuperación comprobado.
