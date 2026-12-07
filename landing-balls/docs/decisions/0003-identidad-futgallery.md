# ADR 0003 — Identidad FutGallery y manual de imagen en tokens

- Estado: aceptada
- Fecha: 2026-12-07
- Afecta a: `src/styles.css` (`:root`), `core/config/site.config.ts`, `core/config/brand.ts` (nuevo), SEO (titles, schema.org, llms.txt, robots.txt, Open Graph)

## Contexto
El negocio cambia de nombre de MundBall a **FutGallery** y se define como tienda de coleccionables de fútbol (por ahora, réplicas de los balones de los Mundiales). El cliente entregó una paleta de 4 colores y pidió conservar las tipografías actuales. El logo definitivo aún no existe. Antes, la paleta tenía 15 colores sueltos en `:root` y había colores de marca escritos a mano en componentes y canvas.

## Decisión
- **Colores:** 4 colores de marca editables (`--brand-gold` #e5bf35, `--brand-chalk` #eef1ea, `--brand-pitch` #133024, `--brand-black` #080808). Los tonos (`--pitch-*`, `--chalk-*`, `--gold-*`), textos atenuados, líneas y sombras se derivan con `color-mix()`. Los componentes siguen usando los mismos tokens de rol (`--card`, `--ink`, `--on-dark`…), así que no cambian.
- `--leather` (marrón, fuera de la paleta) se reemplaza por `--gold-deep`, un dorado oscuro derivado con contraste ≥ 4,5:1 sobre tiza.
- Los `rgb()` con colores de marca escritos en componentes pasan a `color-mix(in srgb, var(--token) N%, transparent)`.
- **Tipografías:** 3 familias de marca con rol fijo: `--font-display` (Big Shoulders Display, títulos), `--font-body` (Instrument Sans, texto) y `--font-mono` (IBM Plex Mono, datos y etiquetas).
- **Canvas 3D:** no leen variables CSS, así que usan `core/config/brand.ts`, espejo de los 4 colores y las 3 familias.
- **Marca y SEO:** nombre, eslogan (provisional), prefijo de SKU y dominio (placeholder `https://futgallery.com.co`) en `SITE`. Los textos con el nombre de la marca lo leen de `SITE.name`. La imagen general para compartir pasa de `/og/mundball.jpg` a `/og/general.jpg` (sin nombre de marca en la ruta).

## Alternativas descartadas
- **Escribir a mano todos los tonos en hexadecimal:** cambiar la marca obligaría a recalcular unos 12 valores.
- **Sintaxis de color relativo (`oklch(from …)`):** conserva mejor la saturación, pero en iOS anteriores a 17/18 el token queda inválido; `color-mix()` funciona desde Safari 16.2.
- **Leer las variables CSS desde los canvas en tiempo de ejecución:** los tonos derivados con `color-mix()` no siempre los acepta `fillStyle` en todos los navegadores.

## Consecuencias
- Para cambiar la paleta se editan los 4 `--brand-*` de `src/styles.css` **y** `core/config/brand.ts` (y `BRAND_TONES` si cambia el verde).
- El dominio placeholder cambió: los QR/NFC que se impriman deben usar el dominio definitivo. Bloquea el deploy hasta confirmarlo.
- Hay que regenerar las imágenes de `public/og/` (`npm run og`) y el `favicon.ico` con los colores nuevos.
