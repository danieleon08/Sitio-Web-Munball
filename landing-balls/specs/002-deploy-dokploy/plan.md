# Plan 002 — Publicación en producción (Dokploy)

- Spec: `specs/002-deploy-dokploy/spec.md` (**borrador sin entrevista**)
- Constitución: `docs/constitution.md` v1.0.1
- Fecha: 2026-11-23
- Estado: **preliminar**. Se basa solo en lo que ya se sabe del proyecto y del kit. Las decisiones marcadas como [NECESITA ACLARACIÓN] se cierran en la entrevista de la spec (T1 de `task.md`). Si la spec cambia algo, primero se actualiza la spec y después este plan (principio 2).

## 1. Arquitectura de despliegue

```
GitHub (Landing-balls, rama de producción)
   │  push / deploy manual
   ▼
Dokploy en el VPS ── construye el Dockerfile del repo
   │
   ▼
Contenedor node:24-alpine · usuario sin root · PORT=4000
   node dist/landing-balls/server/server.mjs
   │   (Express + Angular SSR: 48 rutas prerenderizadas, 301, 404, sitemap, llms.txt)
   ▼
Proxy de Dokploy (Traefik) · TLS Let's Encrypt · futgallery.com.co + www.futgallery.com.co
   ▼
Visitantes, Google y bots de IA
```

| Pieza | Archivo o lugar | Origen |
|---|---|---|
| Imagen | `Dockerfile` (nuevo, raíz del repo) | Plantilla del kit `ng-new-project/templates/Dockerfile.ssr`, con `__APP_NAME__` = `landing-balls` |
| Exclusiones | `.dockerignore` (nuevo) | Plantilla del kit (excluye `node_modules`, `dist`, `.git`, `.env*`, `.claude`, `CLAUDE.md`) |
| Servidor | `src/server.ts` | Existente: estáticos con caché de 1 año + SSR |
| Hosts permitidos | `angular.json` → `security.allowedHosts` | Existente: `futgallery.com.co`, `www.futgallery.com.co`, `localhost` |
| Dominio | `SITE.url`, `public/robots.txt`, `allowedHosts` | Existente (placeholder `https://futgallery.com.co`) |
| Servicio | Panel de Dokploy | Manual, documentado en T8 |

## 2. Datos y configuración

- **Variables de entorno:** solo `PORT` (4000). No hay secretos: el sitio no tiene backend (principio 1). `NODE_ENV=production` va en la imagen.
- **Datos del negocio:** antes del deploy se confirman los 5 datos de la checklist de la spec 002: tiempo de envío, plazo de cambios, WhatsApp, tamaño y guía de seguimiento (principio 8).
- **El dominio vive hoy en 3 lugares** (`SITE.url`, `robots.txt` y `allowedHosts`), lo que rompe la idea de "una sola fuente por dato" del principio 5. Ver D-4.

## 3. Lógica no trivial (pseudocódigo)

**Puerta de publicación (antes de cada deploy)**
```
si alguna casilla de la checklist de datos está sin marcar → NO publicar
si `verify` (build, tests, SSR) falla → NO publicar
si `/verify release` no termina con 0 → NO publicar
si SITE.url ≠ dominio real o SITE.contact.whatsapp es el placeholder → NO publicar
publicar
```

**Verificación después del deploy (smoke test)**
```
para cada URL en [/, /detail/mundial-2014, /detail/mundial-2014/info, /regalos-para-hinchas]:
  esperar 200 y que el HTML contenga el <h1> esperado
/balon/brasil-2014-brazuca → 301 a /detail/mundial-2014
/no-existe → 404
/sitemap.xml → 200 con 25 <loc> (home + regalos + 23 fichas)
/robots.txt → 200 con "Sitemap: https://<dominio>/sitemap.xml"
http:// → redirige a https://
www ↔ apex → redirige a la versión canónica
pedido real por WhatsApp desde la ficha → llega al número del negocio con el texto correcto
```

**Rollback**
```
si el smoke test falla → en Dokploy, volver a desplegar el commit anterior que pasó → repetir el smoke test
```

## 4. Contrato con el exterior

| Elemento | Valor |
|---|---|
| Puerto del contenedor | 4000 (`EXPOSE 4000`) |
| Dominios | `futgallery.com.co` y `www.futgallery.com.co` [NECESITA ACLARACIÓN: dominio real y cuál es el canónico] |
| HTTPS | Obligatorio; HTTP → HTTPS con 301 |
| Caché | Estáticos `max-age=1y`; `sitemap.xml` y `llms.txt` `max-age=3600`; HTML prerenderizado según Angular SSR |
| Health check | `GET http://localhost:4000/` → 200 (`localhost` ya está en `allowedHosts`) |
| Estados HTTP | Iguales al plan 001 §4: 200, 301 en `/balon/:slug`, 404 |

## 5. Decisiones técnicas

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| D-1 | Contenedor Node con SSR (Dockerfile del kit) | El sitio necesita servidor para la 301 de `/balon/:slug`, el 404 real, `sitemap.xml` y `llms.txt` | Nginx estático (pierde la 301 y el 404 con estado, y habría que generar el sitemap en el build) |
| D-2 | Build dentro de la imagen (multi-stage) | Imagen reproducible desde el repo; Dokploy solo necesita el Dockerfile | Subir `dist/` ya compilado (depende de la máquina de quien despliega) |
| D-3 | Comprobar si la etapa runtime necesita `npm ci --omit=dev` | El bundle del servidor parece autocontenido; quitar el paso reduciría el tamaño y la superficie de la imagen | Mantenerlo sin medir (se hace solo si la comprobación de T5 lo exige) |
| D-4 | Generar `robots.txt` desde `SITE.url` en `server.ts`, igual que `sitemap.xml` | Principio 5: el dominio queda en un solo dato (más `allowedHosts`, que es configuración del build) | Mantener `robots.txt` estático y editar el dominio a mano en dos lugares |
| D-5 | Puerta de publicación manual con `/verify release` | Principio 6: Lighthouse y WCAG antes de cada deploy, sin montar CI todavía | Pipeline de CI con Lighthouse (más infraestructura para un sitio de un solo equipo) [NECESITA ACLARACIÓN] |
| D-6 | Rollback redeployando el commit anterior en Dokploy | Simple y sin estado: el sitio no tiene base de datos | Blue/green (innecesario sin datos ni tráfico alto) |
| D-7 | Search Console, Google Business Profile y GA4 quedan fuera del código | `docs/seo-brief.md` los lista como tareas del negocio; GA4 además requiere consentimiento (ADR 0001, B-3 de la spec 001) | Activar GA4 en el deploy (incumple el principio 5 sin aviso de consentimiento) |

## 6. Estrategia de pruebas

| Nivel | Qué | Cuándo |
|---|---|---|
| Unitarias | `verify` (build, tests, SSR); test nuevo para `robots.txt` generado (D-4) | En cada tarea |
| Contenedor local | `docker build` + `docker run -p 4000:4000`; smoke test del §3 contra `http://localhost:4000` | T5 |
| Calidad | `/verify release` contra el contenedor local | T9, antes de cada deploy |
| Producción | Smoke test del §3 contra el dominio real, incluido un pedido real por WhatsApp | T11, después de cada deploy |

## 7. Riesgos

| Riesgo | Mitigación |
|---|---|
| Archivos de `public/` sin hash (imágenes OG y fotos de balones) con caché de 1 año: un cambio de imagen no llegaría a los navegadores | Revisar en T5 si hay que bajar el `maxAge` de los archivos sin hash o versionar sus nombres [NECESITA ACLARACIÓN] |
| Dominio real distinto de `futgallery.com.co` | D-4 reduce los cambios; T3 actualiza `allowedHosts` |
| Publicar datos sin confirmar | La puerta de publicación (§3) bloquea el deploy |
| El rendimiento de la spec 001 sigue por debajo de 90 | La puerta exige `/verify release` en verde: la spec 002 depende de cerrar B-2 de la spec 001 |

## 8. Cobertura de la spec

La spec 002 todavía no tiene RF; solo tiene la checklist de datos y dudas abiertas. Cobertura actual:

| Elemento de la spec | Parte del plan |
|---|---|
| Checklist: tiempo de envío, plazo de cambios, WhatsApp, tamaño, guía de seguimiento | §2, puerta de §3, T2–T3 |
| Duda: dominio | §4, D-4, T3, T10 |
| Duda: SSR en contenedor | §1, D-1–D-3, T4–T5 |
| Duda: verificación previa al deploy | §3, D-5, T9 |
| Duda: rollback | §3, D-6, T12 |
