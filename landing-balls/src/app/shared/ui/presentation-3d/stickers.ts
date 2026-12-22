/**
 * Stickers de las cajas (texturas en canvas). El código QR de las dos cajas es el de la marca
 * (`drawBrandQr`): módulos claros sobre verde cancha y el isotipo dorado al centro.
 * - Caja de acrílico: sticker inteligente en el centro de la tapa, con el código QR y debajo un
 *   símbolo pequeño de lectura sin contacto (ahí va el chip NFC).
 * - Caja plástica: solo el código QR, sin chip, textos ni bordes.
 * Todos abren la ficha del dueño; el QR también se lee desde la pantalla al acercar.
 * La placa de la caja de colección usa `drawQr` (módulos oscuros sobre fondo claro).
 */

import { BRAND_COLORS, BRAND_FONTS, BRAND_TONES } from '../../../core/config/brand';
import { QrMatrix, encodeQr } from '../../../core/utils/qr-code';
import { LOGO_MARK } from '../../../layout/brand-logo/brand-logo-paths';

/** Tamaño del lienzo del sticker (proporción ancho / alto = STICKER_ASPECT). */
export const STICKER_WIDTH = 768;
export const STICKER_HEIGHT = 872;
export const STICKER_ASPECT = STICKER_WIDTH / STICKER_HEIGHT;

const FONT_MONO = BRAND_FONTS.mono;

// Colores del manual de imagen (core/config/brand.ts).
const PITCH_950 = BRAND_TONES.pitchDeep;
const PITCH_900 = BRAND_COLORS.pitch;
const PITCH_700 = BRAND_TONES.pitchLight;
const CHALK = BRAND_COLORS.chalk;
const GOLD = BRAND_COLORS.gold;
const INK = BRAND_COLORS.black;

/** Logo de FutGallery (mismo trazo que `layout/brand-logo`, en un lienzo de 32 × 32). */
export function drawBrandMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
): void {
  ctx.save();
  ctx.translate(cx - size / 2, cy - size / 2);
  ctx.scale(size / 32, size / 32);
  ctx.fillStyle = CHALK;
  ctx.beginPath();
  ctx.arc(16, 16, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.fill(new Path2D('M16 9.6l6 4.4-2.3 7h-7.4L10 14z'));
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D('M16 2.5v7.1M22 14l6.5-2M19.7 21l4 5.6M12.3 21l-4 5.6M10 14l-6.5-2'));
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(16, 16, 13.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Símbolo de lectura sin contacto: un punto y tres ondas que se abren hacia la derecha. */
export function drawContactless(
  ctx: CanvasRenderingContext2D,
  x: number,
  cy: number,
  r: number,
): void {
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.fillStyle = GOLD;
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.arc(x, cy, r * 0.1, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(x, cy, r * (0.4 + i * 0.3), -Math.PI / 4.4, Math.PI / 4.4);
    ctx.stroke();
  }
  ctx.restore();
}

/** ¿El módulo (x, y) es parte de uno de los tres patrones de posición (7 × 7)? */
function inFinder(x: number, y: number, n: number): boolean {
  const corner = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7;
  return corner(0, 0) || corner(n - 7, 0) || corner(0, n - 7);
}

/** Patrón de posición de marca: marco redondeado verde y centro verde más claro. */
function drawFinder(ctx: CanvasRenderingContext2D, x: number, y: number, cell: number): void {
  // Radios moderados: con esquinas muy redondas la cámara deja de reconocer el patrón.
  const outer = cell * 7;
  ctx.fillStyle = PITCH_950;
  ctx.beginPath();
  ctx.roundRect(x, y, outer, outer, cell);
  ctx.roundRect(x + cell, y + cell, outer - 2 * cell, outer - 2 * cell, cell * 0.6);
  ctx.fill('evenodd');
  ctx.fillStyle = PITCH_700;
  ctx.beginPath();
  ctx.roundRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell * 0.6);
  ctx.fill();
}

/** Cuadro donde va el código QR (incluida su zona de silencio clara). */
export interface QrPanel {
  x: number;
  y: number;
  size: number;
}

/**
 * Código QR real (corrección Q) con los patrones de posición de la marca y, al centro, el logo de
 * FutGallery sobre un halo claro. Se dibuja sobre un fondo claro que ya ocupa `panel`.
 */
export function drawQr(ctx: CanvasRenderingContext2D, url: string, panel: QrPanel): void {
  const modules = encodeQr(url, 'Q');
  const n = modules.length;
  // Dos módulos y medio de margen claro alrededor del código (zona de silencio).
  const cell = Math.floor(panel.size / (n + 5));
  const qrX = panel.x + Math.round((panel.size - cell * n) / 2);
  const qrY = panel.y + Math.round((panel.size - cell * n) / 2);

  // Logo al centro: se despejan los módulos bajo su halo (la corrección Q los recupera).
  const center = { x: qrX + (cell * n) / 2, y: qrY + (cell * n) / 2 };
  const logoRadius = cell * 3.6;
  const haloRadius = logoRadius + cell * 0.9;
  const underLogo = (x: number, y: number) =>
    Math.hypot(qrX + (x + 0.5) * cell - center.x, qrY + (y + 0.5) * cell - center.y) <
    haloRadius + cell * 0.5;

  ctx.fillStyle = PITCH_950;
  modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      // Módulos cuadrados y contiguos: es lo que mejor lee la cámara a distancia.
      if (dark && !inFinder(x, y, n) && !underLogo(x, y)) {
        ctx.fillRect(qrX + x * cell, qrY + y * cell, cell, cell);
      }
    }),
  );
  drawFinder(ctx, qrX, qrY, cell);
  drawFinder(ctx, qrX + (n - 7) * cell, qrY, cell);
  drawFinder(ctx, qrX, qrY + (n - 7) * cell, cell);

  ctx.fillStyle = CHALK;
  ctx.beginPath();
  ctx.arc(center.x, center.y, haloRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PITCH_900;
  ctx.beginPath();
  ctx.arc(center.x, center.y, logoRadius, 0, Math.PI * 2);
  ctx.fill();
  drawBrandMark(ctx, center.x, center.y, logoRadius * 1.75);
}

/** Radios de un módulo, en módulos: arriba izquierda, arriba derecha, abajo derecha, abajo izquierda. */
export type ModuleCorners = [number, number, number, number];

/** Curva amplia de las puntas y curva leve de las esquinas, en módulos. */
const TIP = 0.8;
const SOFT = 0.2;

/**
 * Forma de un módulo del QR de marca según sus vecinos: suelto es una hoja, en el extremo de un
 * trazo termina en punta, en una esquina se redondea apenas y en medio de un trazo queda recto.
 */
export function moduleCorners(
  up: boolean,
  right: boolean,
  down: boolean,
  left: boolean,
): ModuleCorners {
  const neighbors = [up, right, down, left].filter(Boolean).length;
  if (neighbors === 0) return [0.35, 0.6, 0.35, 0.6];
  if (neighbors === 1) {
    if (down) return [SOFT, TIP, 0, 0];
    if (left) return [0, SOFT, TIP, 0];
    if (up) return [0, 0, SOFT, TIP];
    return [TIP, 0, 0, SOFT];
  }
  return [
    up || left ? 0 : SOFT,
    up || right ? 0 : SOFT,
    down || right ? 0 : SOFT,
    down || left ? 0 : SOFT,
  ];
}

/** Hueco del isotipo al centro del QR de marca, en módulos (la corrección Q lo recupera). */
const LOGO_CLEAR_WIDTH = 9;
const LOGO_CLEAR_HEIGHT = 11;

/**
 * Código QR de la marca (corrección Q): módulos claros con forma de hoja, patrones de posición
 * cuadrados y el isotipo dorado al centro. Se dibuja sobre un fondo verde que ya ocupa `panel`.
 */
export function drawBrandQr(ctx: CanvasRenderingContext2D, url: string, panel: QrPanel): void {
  const modules: QrMatrix = encodeQr(url, 'Q');
  const n = modules.length;
  // Dos módulos y medio de margen verde alrededor del código (zona de silencio).
  const cell = Math.floor(panel.size / (n + 5));
  const qrX = panel.x + Math.round((panel.size - cell * n) / 2);
  const qrY = panel.y + Math.round((panel.size - cell * n) / 2);

  const middle = (n - 1) / 2;
  const underLogo = (x: number, y: number) =>
    Math.abs(x - middle) < LOGO_CLEAR_WIDTH / 2 && Math.abs(y - middle) < LOGO_CLEAR_HEIGHT / 2;
  const filled = (x: number, y: number) =>
    !!modules[y]?.[x] && !inFinder(x, y, n) && !underLogo(x, y);

  ctx.fillStyle = CHALK;
  ctx.beginPath();
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (!filled(x, y)) continue;
      const corners = moduleCorners(
        filled(x, y - 1),
        filled(x + 1, y),
        filled(x, y + 1),
        filled(x - 1, y),
      );
      ctx.roundRect(
        qrX + x * cell,
        qrY + y * cell,
        cell,
        cell,
        corners.map((radius) => radius * cell),
      );
    }
  }
  ctx.fill();

  // Patrones de posición: marco y centro cuadrados.
  for (const [x, y] of [
    [0, 0],
    [n - 7, 0],
    [0, n - 7],
  ]) {
    const left = qrX + x * cell;
    const top = qrY + y * cell;
    ctx.beginPath();
    ctx.rect(left, top, 7 * cell, 7 * cell);
    ctx.rect(left + cell, top + cell, 5 * cell, 5 * cell);
    ctx.rect(left + 2 * cell, top + 2 * cell, 3 * cell, 3 * cell);
    ctx.fill('evenodd');
  }

  // Isotipo (vitrina con balón) en dorado, con medio módulo de aire arriba y abajo.
  const scale = ((LOGO_CLEAR_HEIGHT - 1) * cell) / LOGO_MARK.height;
  ctx.save();
  ctx.translate(
    qrX + (n * cell - LOGO_MARK.width * scale) / 2,
    qrY + (n * cell - LOGO_MARK.height * scale) / 2,
  );
  ctx.scale(scale, scale);
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.5;
  ctx.fill(new Path2D(LOGO_MARK.glass));
  ctx.globalAlpha = 1;
  ctx.fill(new Path2D(LOGO_MARK.solid), 'evenodd');
  ctx.restore();
}

/**
 * Sticker NFC + QR de la tapa de acrílico: el QR de marca y, debajo, el símbolo pequeño de lectura
 * sin contacto. Las esquinas redondeadas las recorta la geometría.
 */
export function drawSmartSticker(url: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = STICKER_WIDTH;
  canvas.height = STICKER_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const W = STICKER_WIDTH;

  ctx.fillStyle = PITCH_900;
  ctx.fillRect(0, 0, W, STICKER_HEIGHT);
  drawBrandQr(ctx, url, { x: 0, y: 0, size: W });

  // Símbolo NFC con su palabra, centrados bajo el código.
  const rowY = 792;
  const waves = 62;
  const gap = 22;
  ctx.font = `600 46px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const label = 'NFC';
  const start = (W - (waves + gap + ctx.measureText(label).width)) / 2;
  drawContactless(ctx, start + 4, rowY, waves);
  ctx.fillStyle = GOLD;
  ctx.fillText(label, start + waves + gap, rowY + 3);

  return canvas;
}

/** Lado del lienzo de la etiqueta QR de la caja plástica (es cuadrada). */
export const SCAN_STICKER_SIZE = 640;

/**
 * Etiqueta de la caja plástica: solo el QR de marca sobre verde cancha (sin chip NFC). Las esquinas
 * redondeadas las recorta la geometría.
 */
export function drawScanSticker(url: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SCAN_STICKER_SIZE;
  canvas.height = SCAN_STICKER_SIZE;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = PITCH_900;
  ctx.fillRect(0, 0, SCAN_STICKER_SIZE, SCAN_STICKER_SIZE);
  drawBrandQr(ctx, url, { x: 0, y: 0, size: SCAN_STICKER_SIZE });
  return canvas;
}
