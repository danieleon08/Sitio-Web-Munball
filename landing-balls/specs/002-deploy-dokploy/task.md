# Tareas 002 — Publicación en producción (Dokploy)

- Spec: `specs/002-deploy-dokploy/spec.md` · Plan: `specs/002-deploy-dokploy/plan.md` (preliminar)
- Fecha: 2026-11-23
- Depende de: **spec 001 cerrada** (T18 y T19 de `specs/001-landing-mvp/task.md`), porque la puerta de publicación exige `/verify release` en verde.
- Regla: una tarea a la vez; al cerrar se marca la casilla, se indica qué cubre y se para. Las tareas marcadas como **manual** las ejecuta una persona; el agente prepara los pasos y verifica el resultado.
- Rama sugerida: `feat/002-deploy-dokploy`.

## Fase 0 — Spec

- [ ] **T1 · Completar la spec 002** · spec
  `/spec-generator 002-deploy-dokploy` sobre el borrador actual: RF de publicación, dominio y versión canónica (www o apex), puerta de calidad, rollback y lo que queda fuera de alcance. Después, ajustar este plan y estas tareas si algo cambió.
  Hecho cuando: la spec está "aprobada", no quedan [NECESITA ACLARACIÓN] en el plan y la checklist de datos sigue intacta.

## Fase 1 — Datos del negocio (principio 8)

- [ ] **T2 · Confirmar los datos pendientes con el negocio** · checklist · **manual**
  Tiempo de envío, plazo de cambios, número de WhatsApp, tamaño de la réplica y si se comparte la guía de seguimiento.
  Hecho cuando: las 5 casillas de la checklist de `spec.md` están marcadas con el valor confirmado y la fecha.

- [ ] **T3 · Cargar los datos confirmados y el dominio real** · checklist, D-4
  Actualizar `site.config.ts` (y quitar los `// placeholder` y `// supuesto` de lo confirmado), la FAQ si se descarta la guía de seguimiento, y `allowedHosts` en `angular.json` si el dominio cambia. Test que falle si queda el número placeholder `573000000000`.
  Hecho cuando: `grep -rn "placeholder\|supuesto" src/app/core/config/site.config.ts` solo muestra datos fuera de la checklist (correo, Instagram, horario), el test pasa y `verify` está en verde.

## Fase 2 — Imagen Docker

- [ ] **T4 · Dockerfile y .dockerignore** · D-1, D-2
  Copiar las plantillas del kit (`Dockerfile.ssr` → `Dockerfile`, `.dockerignore`) con `__APP_NAME__` = `landing-balls`. Agregar `HEALTHCHECK` contra `http://localhost:4000/`.
  Hecho cuando: `docker build -t futgallery-web .` termina sin errores.

- [ ] **T5 · Probar el contenedor en local** · D-3, plan §3
  `docker run --rm -p 4000:4000 futgallery-web` y smoke test del plan §3 contra `http://localhost:4000`. Comprobar si el servidor arranca sin `npm ci --omit=dev` en la etapa runtime (D-3) y anotar el tamaño de la imagen antes y después. Revisar el riesgo de caché de 1 año en `public/` (plan §7).
  Hecho cuando: todas las comprobaciones del smoke test pasan y la decisión de D-3 y la de caché quedan anotadas aquí con datos.

- [ ] **T6 · Generar robots.txt desde SITE.url** · D-4
  Test primero: `robots.txt` servido por Express contiene la política de bots actual (6 permitidos, 6 bloqueados, `Disallow: /og/` y `/render/`) y `Sitemap: <SITE.url>/sitemap.xml`. Luego mover la generación a `server.ts` / `site-files.ts` y borrar `public/robots.txt` (con aprobación, por la regla de "preguntar antes de borrar").
  Hecho cuando: el test pasa, `curl /robots.txt` en el SSR local devuelve el mismo contenido que hoy y el dominio solo vive en `SITE.url` y `allowedHosts`.

## Fase 3 — Puerta de calidad

- [ ] **T7 · Checklist de publicación en AGENTS.md** · D-5, plan §3
  Agregar a `AGENTS.md` la puerta de publicación del plan §3 (datos confirmados, `verify`, `/verify release`, dominio y WhatsApp reales) y los pasos de rollback.
  Hecho cuando: la sección existe y cualquier agente puede seguirla sin otro contexto.

- [ ] **T8 · Configurar el servicio en Dokploy** · D-1, D-6 · **manual**
  Aplicación desde el repo de GitHub, build por Dockerfile, puerto 4000, health check, dominio(s) con HTTPS (Let's Encrypt) y redirección HTTP → HTTPS. El agente deja los pasos exactos en esta tarea.
  Hecho cuando: Dokploy muestra el servicio "healthy" con un deploy de prueba.

- [ ] **T9 · `/verify release` antes del primer deploy** · principio 6
  Contra el contenedor local de T5, con las 4 rutas de `.claude/ng-kit.json`.
  Hecho cuando: el script termina con 0 y la tabla queda pegada aquí.

## Fase 4 — Publicación

- [ ] **T10 · Dominio y versión canónica** · plan §4 · **manual**
  DNS de `futgallery.com.co` y `www` apuntando al VPS; redirección 301 de la versión no canónica a la canónica (definida en T1).
  Hecho cuando: `curl -I http://www.<dominio>` y `curl -I http://<dominio>` terminan en 200 sobre la URL canónica con HTTPS.

- [ ] **T11 · Smoke test en producción** · plan §3
  El smoke test del plan §3 contra el dominio real, incluido un pedido real por WhatsApp desde una ficha.
  Hecho cuando: todas las comprobaciones pasan y el mensaje de WhatsApp llega al número del negocio.

- [ ] **T12 · Probar el rollback** · D-6
  Volver a desplegar en Dokploy el commit anterior, comprobar que responde y regresar a la versión actual.
  Hecho cuando: el rollback y el regreso tardan menos de 10 minutos [NECESITA ACLARACIÓN: confirmar el objetivo en T1] y quedan documentados en `AGENTS.md`.

## Fase 5 — Fuera del código (seguimiento)

- [ ] **T13 · Tareas del negocio tras publicar** · D-7 · **manual**
  Enviar `sitemap.xml` a Google Search Console, crear el Google Business Profile con la dirección exacta de `SITE.store` y dejar GA4 apagado hasta la spec de consentimiento.
  Hecho cuando: Search Console muestra el sitemap como "correcto" y el perfil de negocio está en revisión o publicado.

- [ ] **T14 · Validación y cierre de la spec 002** · todos
  Prompt 7 del flujo SDD sobre la spec 002 ya completa (T1).
  Hecho cuando: el veredicto es "spec cumplida" y la spec pasa a "implementada".
