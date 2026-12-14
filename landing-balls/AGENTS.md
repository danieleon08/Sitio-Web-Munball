# AGENTS.md — FutGallery (landing)

> Contexto para agentes de IA (Claude Code, Codex, Cursor, opencode). `CLAUDE.md` solo importa este archivo.
> Hechos y reglas, no tutoriales. Los principios innegociables están en `docs/constitution.md`.

## Proyecto
- Cliente: FutGallery (antes MundBall). Tienda de coleccionables de fútbol; por ahora vende réplicas en miniatura de los balones de los 23 Mundiales (1930–2026), con su historia y una caja de colección.
- Eslogan: "Convierte el fútbol en tu galería personal" (en `SITE.slogan`).
- Sitio: `https://futgallery.com.co` (placeholder, pendiente de confirmar).
- Objetivo: vender. La conversión principal es abrir una conversación por WhatsApp desde el botón "Lo quiero", el formulario de pedido o el botón flotante.
- Público: hinchas y coleccionistas en Colombia, y personas que buscan un regalo para un hincha.
- Brief del negocio y SEO: `docs/seo-brief.md`. Ahí están los supuestos marcados como **[POR CONFIRMAR]**.
- Marca (manual de imagen, ADR 0003): 4 colores de marca `--brand-gold` #e5bf35, `--brand-chalk` #eef1ea, `--brand-pitch` #133024, `--brand-black` #080808, y 3 tipografías `--font-display` (Big Shoulders Display), `--font-body` (Instrument Sans) y `--font-mono` (IBM Plex Mono), en `src/styles.css` (`:root`). Los demás colores se derivan con `color-mix()`. Los canvas 3D usan el espejo `core/config/brand.ts`. Logo: vitrina con balón + palabra FUTGALLERY, en vector en `layout/brand-logo/` (`row` en el header, `stack` en el footer); versiones descargables (con fondo, transparente, negro y blanco) en `public/brand/`.

## Stack
- Angular 22 · SSR con `@angular/ssr` (servidor Express en `src/server.ts`) · prerender por ruta en `app.routes.server.ts`.
- Zoneless: no hay `zone.js`. Hidratación con `withEventReplay()` y `withIncrementalHydration()`.
- Estilos: CSS plano con tokens en `src/styles.css`; un `.css` por componente.
- 3D: `three` en `shared/ui/presentation-3d/` (modelo de la caja y el balón).
- Tests: Vitest con `@angular/build:unit-test`, más `jsdom`.
- Backend: ninguno. Pagos: ninguno; se coordinan por WhatsApp.
- Despliegue: Dokploy (Docker) en VPS · [POR COMPLETAR en `specs/002-deploy-dokploy/`].

## Comandos
- Dev: `npm start` (http://localhost:4200)
- Build: `npm run build`
- Tests: `npm test -- --watch=false`
- SSR local tras el build: `npm run serve:ssr:landing-balls` (http://localhost:4000)
- Imágenes para compartir (Open Graph): `npm run og`
- Fotos de los balones para el catálogo: `npm run balls`
- Formato: `npx prettier --write <archivos>`, con la configuración de `.prettierrc`.
- Lint: no hay ESLint instalado, así que no existe un paso de lint.

## Estructura real
```
src/app/
├── core/
│   ├── config/     site.config.ts (contacto, tienda, envíos), presentations.ts (ÚNICA fuente de precios: presentaciones y colecciones), navigation.ts
│   ├── data/       balls.data.ts (catálogo de los 23 balones)
│   ├── models/     ball.model.ts
│   ├── services/   ball-catalog, whatsapp (arma los enlaces de pedido), analytics (GA4, solo navegador)
│   ├── seo/        metadatos, schema.org, sitemap y llms.txt
│   └── utils/      format.ts (COP)
├── shared/
│   ├── pipes/      cop.pipe.ts
│   └── ui/         ball-art, ball-card, collector-box, icon, model-viewer, presentation-3d, presentation-picker, section-heading, whatsapp-fab
├── layout/         header, footer, brand-logo
├── features/
│   ├── home/sections/  hero, catalog, collector-box-section, gift-band, steps, about, faq, contact (`/coleccion` = inicio con la caja de colección 3D abierta: QR + NFC de la caja)
│   ├── ball-detail/    /detail/:mundial (ficha con precios y pedido)
│   ├── ball-owner/     /detail/:mundial/info (ficha del dueño vía sticker NFC o QR, sin precios; `?caja=plastico` desde el QR de la caja plástica)
│   ├── gifts/          /regalos-para-hinchas
│   ├── og-card/        /og/:slug (interna, imágenes OG)
│   ├── ball-snapshot/  /render/balon/:slug (interna, fotos del catálogo)
│   └── not-found/
├── app.routes.ts · app.routes.server.ts
└── app.config.ts · app.config.server.ts
docs/    constitution.md, seo-brief.md, decisions/ (ADR NNNN-titulo.md)
specs/   NNN-nombre/{spec,plan,tasks}.md
```

## Convenciones Angular (código nuevo)
- Componentes standalone, con `ChangeDetectionStrategy.OnPush` explícito.
- Estado con signals (`signal`, `computed`, `viewChild`); `effect` solo si es imprescindible.
- Inputs y outputs con `input()`, `output()` y `model()`. Dependencias con `inject()`, no por constructor.
- Control flow nativo: `@if`, `@for` (siempre con `track`), `@switch`, `@let`. `@defer (on viewport)` para lo pesado bajo el pliegue, sobre todo el 3D.
- Rutas lazy con `loadComponent`. Cada ruta pública nueva se registra también en `app.routes.server.ts` con su modo de render.
- Nombres de archivo sin sufijo, al estilo del CLI moderno (`catalog.ts`, `catalog.html`, `catalog.css`). Clases sin el sufijo `Component`.
- Prefijo de selector: `app-`.
- Nunca usar `window` ni `document` directamente (por SSR): usar `afterNextRender`, `DOCUMENT` o `isPlatformBrowser`.
- No reintroducir `zone.js`.
- Nada de `any`. Los tipos de dominio van en `core/models/`.
- Precios: siempre desde `PRESENTATIONS` (balón suelto) y `COLLECTIONS` + `collectionPrice()` (colección completa), y se muestran con `CopPipe` o `formatCop`. Nunca precios escritos a mano.
- Enlaces de pedido: siempre con el servicio `WhatsApp`. Nunca armar URLs de `wa.me` en un componente.
- Identificadores en inglés; textos visibles, comentarios y commits en español (Colombia).
- Budgets de `angular.json`: initial 500 kB de aviso y 1 MB de error; estilos por componente 8 kB de aviso y 16 kB de error.

## Flujo de trabajo (SDD)
1. Las features grandes o ambiguas empiezan con `/spec-generator` → `specs/NNN-nombre/spec.md`.
2. Luego vienen `plan.md` y `tasks.md`. Los prompts están en el `README.MD` de la skill `spec-generator`.
3. Se implementa **una tarea a la vez**: `/ng-feature Implementa SOLO Tn de specs/NNN-nombre/tasks.md`. Primero los tests; al terminar se marca la tarea y se para.
4. Si un requisito cambia, primero se edita la spec, después el plan y las tareas, y al final el código.
5. **Al cerrar una spec:** validación RF por RF más la verificación de calidad (ver "Verificación obligatoria").
6. **Decisiones técnicas relevantes** y todo cambio a `docs/constitution.md` → ADR en `docs/decisions/NNNN-titulo.md` (contexto, decisión, alternativas descartadas, consecuencias), aprobado antes de aplicar el cambio.
7. Los cambios pequeños y claros (estilos, textos, 1–3 archivos) no necesitan spec: van directo con `/ng-ui` o `/ng-feature`.

## Reglas de trabajo (obligatorias)
1. Cambios mínimos y precisos: toca solo lo necesario para la tarea.
2. **Pregunta antes de** modificar `src/styles.css` (tokens), `shared/`, `layout/`, `app.routes.ts`, `app.routes.server.ts`, `app.config*.ts`, `src/server.ts`, `core/config/`, `package.json` o `angular.json`, y antes de borrar archivos.
3. Si un cambio puede romper algo que ya funciona (diseño, ruta, SEO, prerender, enlaces de WhatsApp), detente y explica el riesgo antes de hacerlo.
4. No cambies diseño, textos ni comportamiento que no se pidieron.
5. No instales dependencias sin preguntar.
6. Si estás en `main`, crea una rama (`feat/…`, `fix/…`, `docs/…`) antes de cambiar código.
7. No inventes datos del negocio (teléfono, precios, plazos, disponibilidad, reseñas). Lo que no esté confirmado queda como placeholder con un comentario `// placeholder` o `// supuesto`, y bloquea el deploy (checklist en `specs/002-deploy-dokploy/spec.md`).
8. Analítica: solo agregada, cargada **después** del consentimiento del visitante, y sin datos personales en eventos ni parámetros (nombre, ciudad, teléfono, mensaje). No actives `SITE.analytics.ga4Id` sin un aviso de consentimiento implementado.

## Verificación obligatoria
**En cada tarea:**
- Ejecuta la skill `verify`: build de producción, tests y SSR, y corrige hasta que pase.
- Si la tarea viene de una spec, indica qué RF cubre y qué test lo prueba.
- Reporta: archivos tocados, qué cambió, cómo probarlo (ruta y pasos) y riesgos pendientes.

**Al cerrar una spec y antes de cada deploy** (principio 6 de la constitución): ejecuta `/verify release`.
- Rutas, corridas y umbral: `.claude/ng-kit.json` → `releaseAudit` (`/`, `/detail/mundial-2014`, `/detail/mundial-2014/info`, `/regalos-para-hinchas`; 3 corridas; mínimo 90). La ficha NFC es noindex a propósito y no se mide en SEO (ADR 0002).
- Lighthouse móvil: Rendimiento, Accesibilidad, Buenas prácticas y SEO ≥ 90, con la **mediana de 3 corridas**.
- WCAG 2.2 AA: cero violaciones detectadas por axe-core.
- Corre sobre el SSR local en el puerto 4310 (`allowedHosts` solo acepta `localhost`, no `127.0.0.1`). Tarda unos 7 minutos.

## No tocar
- **URLs `/detail/:mundial`, `/detail/:mundial/info` (con `?caja=plastico` en el QR de la caja plástica) y `/coleccion`.** Están impresas en los stickers NFC y QR de las cajas y en la placa de la caja de colección, y compartidas en redes; si cambian, se rompen enlaces físicos.
- La redirección 301 de `/balon/:slug`, que mantiene vivos los enlaces antiguos.
- La política de bots de `public/robots.txt`: permite los bots de búsqueda y citación de IA y bloquea los de entrenamiento.
- El evento de conversión `whatsapp_click` (analytics).
- Las rutas internas `/og/:slug` y `/render/balon/:slug`: no son indexables y las usan los scripts `npm run og` y `npm run balls`.

## Notas del cliente
- FIFA y adidas son marcas registradas: los nombres de los balones y torneos se usan solo como referencia histórica.
- Cambios de producto solo por defecto de fábrica o daño en el envío. No hay devolución de dinero por cambio de opinión.
- Supuestos pendientes: dominio, horario del punto físico y plazo de cambios (ver `docs/seo-brief.md`).
