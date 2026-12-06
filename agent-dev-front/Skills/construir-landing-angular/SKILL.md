---
name: construir-landing-angular
description: Construye la landing de un cliente en Angular + Tailwind CSS a partir de un brief.md aprobado, en el repo indicado en proyecto.md. Úsala solo cuando el brief está aprobado y no quedan preguntas bloqueantes.
---

# Construir landing en Angular + Tailwind

## Prerrequisitos (verifica antes de empezar)
- `brief.md` con **Estado: Aprobado** y `preguntas.md` sin bloqueantes abiertas. Si no se cumple, vuelve a `analizar-peticion`.
- `proyecto.md` tiene **Repo** y **Rama de trabajo**. Si falta el repo, pregúntale al humano si creas uno nuevo y dónde.
- `proyecto.md` tiene **Plan PockWeb** definido. En Lite, usa la plantilla base (ver `contexto/planes-y-alcance.md`).
- Lee `contexto/estandares.md` y `memoria/MEMORIA.md`.

## 1. Preparar el repo
- Repo existente: haz `git pull` y crea o cambia a la rama `feat/landing-<cliente>`.
- Repo nuevo: crea el proyecto con `ng new <cliente>-landing --style=css --ssr` (usa SSR/prerender si la landing necesita SEO, que es lo normal). Si la CLI ofrece integrar Tailwind, acepta; si no, instálalo manualmente (paso 2).
- Ejecuta `ng version` y anota la versión en `proyecto.md`. Sigue la guía de estilo de **esa** versión (nombres de archivos, sufijos, etc.).

## 2. Tailwind y tokens de marca
- Instala Tailwind según la documentación oficial para Angular, en la versión vigente.
- Define **todos** los tokens de marca en un solo lugar (el bloque `@theme` en `styles.css` si es Tailwind v4, o `tailwind.config` si es v3):
  - Colores: `brand-primary`, `brand-secondary`, `brand-accent`, `surface`, `ink`.
  - Tipografías: `font-display`, `font-body`.
- En el HTML **solo** se usan esos tokens. No se permiten hex sueltos ni valores arbitrarios (`bg-[#123456]`) salvo una justificación escrita en un comentario.
- Carga las fuentes con `preconnect` y `font-display: swap`, o autoalojadas.

## 3. Arquitectura

```
src/app/
├── core/                 # SeoService, config, interceptores si aplica
├── shared/ui/            # Button, SectionHeading, Icon… (reutilizables, sin lógica de negocio)
├── sections/             # Una carpeta por sección del brief
│   ├── hero/
│   ├── benefits/
│   ├── services/
│   ├── testimonials/
│   ├── faq/
│   └── contact/
├── layout/               # Header (nav + CTA), Footer
├── content/
│   └── content.ts        # TODOS los textos del cliente, tipados
└── app.ts / app.html     # Compone las secciones en orden
```

Reglas:
- **Componentes standalone**, `ChangeDetectionStrategy.OnPush`, `inject()` en lugar de constructor y `input()`/`output()` basados en signals.
- Control flow nuevo: `@if`, `@for` (siempre con `track`) y `@defer (on viewport)` para las secciones bajo el pliegue.
- **El contenido está separado de la presentación**: los textos, links y datos viven en `content/content.ts` con interfaces TypeScript. Las secciones los reciben, no los hardcodean. Así, cambiar un texto del cliente no toca componentes.
- Nombres de componentes, clases y variables en **inglés**. Los textos visibles van en el idioma del brief (normalmente español).

## 4. Construir sección por sección
Para cada sección del brief, en orden:
1. Crea el componente en `sections/<nombre>/`.
2. Maqueta **mobile-first** (360 px) y luego `md:` y `lg:`.
3. Conecta los textos desde `content.ts`.
4. Ejecuta `ng build` y verifica que compile. Haz commit: `feat(<section>): add <section> section`.

Antes de seguir con la siguiente sección, la actual debe compilar.

## 5. Estándares obligatorios
- **HTML semántico**: un único `<h1>` (en el hero), jerarquía de headings sin saltos, `<header>`, `<main>`, `<section aria-labelledby>`, `<footer>`.
- **Imágenes**: `NgOptimizedImage` (`ngSrc`) con `width`/`height`, `priority` solo en la imagen del hero, WebP/AVIF y `alt` descriptivo (o `alt=""` si es decorativa).
- **Accesibilidad**: contraste AA, foco visible (`focus-visible:`), labels en formularios, botones como `<button>` y links como `<a>`, navegable con teclado y `prefers-reduced-motion` respetado en las animaciones.
- **SEO**: `SeoService` que setea `Title`, `meta description`, Open Graph, `canonical` y favicon. Agrega `robots.txt` y `sitemap.xml` en `public/`.
- **CTA**:
  - WhatsApp: `https://wa.me/<número>?text=<mensaje codificado>`, con un mensaje precargado distinto por botón (ver `contexto/estandares.md`).
  - Formularios: Reactive Forms con validación y estados de *enviando/éxito/error*. El endpoint (webhook de n8n, API) va en `environment` o en una variable de entorno, nunca hardcodeado ni commiteado si es secreto.
- **Rendimiento**: nada de librerías pesadas para cosas simples (carruseles, animaciones). Prefiere CSS y `@defer`.
- **Footer**: incluye el crédito "Hecho por PockSite" con UTM (snippet en `contexto/estandares.md`).

## 6. Preparar para Dokploy
- `Dockerfile` multi-stage:
  - Landing prerenderizada o estática: `node` para el build y `nginx:alpine` sirviendo `dist/<app>/browser`, con fallback a `index.html`.
  - SSR: `node` para el build y `node:<lts>-alpine` corriendo `dist/<app>/server/server.mjs`.
- `.dockerignore` con `node_modules`, `dist`, `.angular`, `.git` y `.env*`.
- Verifica que `docker build` funcione si Docker está disponible. Anota el puerto en `proyecto.md`.
- Commit: `chore(docker): add Dockerfile for Dokploy`.

## 7. Cierre de la fase
- `ng build` (producción) sin errores ni warnings nuevos relevantes.
- Busca `lorem`, `TODO` y `placeholder` en el repo. Cada resultado debe estar aprobado y marcado como `TODO(cliente):`.
- Actualiza `proyecto.md` → **Estado: En QA**.
- Reporta al humano: secciones construidas, commits, decisiones técnicas que tomaste y dudas. Luego ejecuta `qa-entrega`.

## No hagas
- Push a `main`, deploy, cambios de DNS ni instalación de servicios externos sin confirmación.
- Inventar textos, testimonios, cifras o fotos del cliente.
- Agregar dependencias sin anotarlas y justificarlas en `proyecto.md` → *Decisiones*.
