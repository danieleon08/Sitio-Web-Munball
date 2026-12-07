/**
 * Manual de imagen de FutGallery para lo que se dibuja en canvas (texturas 3D, stickers),
 * donde no llegan las variables CSS. La interfaz usa los tokens de `src/styles.css`.
 *
 * Los 4 colores de marca son espejo de `--brand-*` en `src/styles.css`: si cambias uno,
 * cambia los dos.
 * Nombre, eslogan y dominio: site.config.ts.
 */

/** Colores de marca (mismos valores que `--brand-*`). */
export const BRAND_COLORS = {
  /** Dorado trofeo: acento. */
  gold: '#e5bf35',
  /** Tiza: fondo claro y texto sobre oscuro. */
  chalk: '#eef1ea',
  /** Verde cancha: fondos oscuros. */
  pitch: '#133024',
  /** Negro: texto principal. */
  black: '#080808',
} as const;

/**
 * Tonos derivados que usan los canvas. Equivalen a los `color-mix()` de `src/styles.css`
 * (--pitch-950 y --pitch-700) con la paleta actual; recalcúlalos si cambia la marca.
 */
export const BRAND_TONES = {
  pitchDeep: '#0f1d17',
  pitchLight: '#2b4438',
} as const;

/** Las 3 familias tipográficas (mismas que `--font-*` en `src/styles.css`). */
export const BRAND_FONTS = {
  display: '"Big Shoulders Display", "Arial Narrow", sans-serif',
  body: '"Instrument Sans", system-ui, sans-serif',
  mono: '"IBM Plex Mono", "Cascadia Mono", monospace',
} as const;
