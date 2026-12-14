/**
 * Stickers de las cajas (texturas en canvas):
 * - Caja de acrílico: sticker inteligente en la cara frontal abajo a la derecha. Une el chip NFC y el
 *   código QR: arriba el símbolo de lectura sin contacto con la palabra NFC (ahí va el chip) y debajo
 *   un código QR real (corrección Q) con los colores de la marca y el logo de FutGallery al centro.
 * - Caja plástica: solo código QR, sin chip, en una etiqueta clara con esquinas de encuadre doradas
 *   y la leyenda "Escanéame · Ficha técnica", para que no se confunda con el sticker NFC.
 * Todos abren la ficha del dueño; el QR también se lee desde la pantalla al acercar.
 */

import { BRAND_COLORS, BRAND_FONTS, BRAND_TONES } from '../../../core/config/brand';
import { encodeQr } from '../../../core/utils/qr-code';

/** Tamaño del lienzo del sticker (proporción ancho / alto = STICKER_ASPECT). */
export const STICKER_WIDTH = 768;
export const STICKER_HEIGHT = 900;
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

/**
 * Sticker único NFC + QR. Fuera de las esquinas redondeadas el lienzo queda transparente
 * (el material usa alphaTest para recortarlas).
 */
export function drawSmartSticker(url: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = STICKER_WIDTH;
  canvas.height = STICKER_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const W = STICKER_WIDTH;

  // Tarjeta verde de cancha con filete dorado.
  const fill = ctx.createLinearGradient(0, 0, W, STICKER_HEIGHT);
  fill.addColorStop(0, '#123a2b');
  fill.addColorStop(0.6, PITCH_900);
  fill.addColorStop(1, PITCH_950);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, STICKER_HEIGHT, 72);
  ctx.fill();
  ctx.strokeStyle = 'rgba(245, 197, 24, 0.8)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(16, 16, W - 32, STICKER_HEIGHT - 32, 58);
  ctx.stroke();

  // Encabezado: símbolo NFC y la palabra.
  const headerY = 112;
  ctx.font = `600 60px ${FONT_MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';
  const label = 'NFC';
  const labelWidth = ctx.measureText(label).width;
  const iconWidth = 90;
  const gap = 22;
  const start = (W - (iconWidth + gap + labelWidth)) / 2;
  drawContactless(ctx, start + 4, headerY, 92);
  ctx.fillStyle = CHALK;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, start + iconWidth + gap, headerY + 3);

  // Panel claro con el código QR.
  const panel = { x: 56, y: 186, size: W - 112 };
  ctx.fillStyle = CHALK;
  ctx.beginPath();
  ctx.roundRect(panel.x, panel.y, panel.size, panel.size, 44);
  ctx.fill();

  drawQr(ctx, url, panel);

  return canvas;
}

/** Tamaño del lienzo de la etiqueta QR de la caja plástica (proporción = SCAN_STICKER_ASPECT). */
export const SCAN_STICKER_WIDTH = 640;
export const SCAN_STICKER_HEIGHT = 780;
export const SCAN_STICKER_ASPECT = SCAN_STICKER_WIDTH / SCAN_STICKER_HEIGHT;

/** Esquinas de encuadre de cámara alrededor de un cuadro. */
function drawScanFrame(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  arm: number,
): void {
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const corners: [number, number, number, number][] = [
    [x, y, 1, 1],
    [x + size, y, -1, 1],
    [x, y + size, 1, -1],
    [x + size, y + size, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * arm);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * arm, cy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Etiqueta de la caja plástica: solo código QR (sin chip NFC). Tarjeta clara con filete verde,
 * "ESCANÉAME" arriba, el QR enmarcado con esquinas de cámara doradas y "FICHA TÉCNICA" en una
 * franja verde abajo.
 */
export function drawScanSticker(url: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SCAN_STICKER_WIDTH;
  canvas.height = SCAN_STICKER_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const W = SCAN_STICKER_WIDTH;
  const H = SCAN_STICKER_HEIGHT;

  ctx.fillStyle = CHALK;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 40);
  ctx.fill();
  ctx.strokeStyle = PITCH_900;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(14, 14, W - 28, H - 28, 30);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = PITCH_900;
  ctx.font = `600 50px ${FONT_MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '8px';
  ctx.fillText('ESCANÉAME', W / 2, 86);

  // QR enmarcado: las esquinas doradas dicen "apunta la cámara aquí".
  const frame = { x: 70, y: 140, size: W - 140 };
  drawScanFrame(ctx, frame.x, frame.y, frame.size, 70);
  drawQr(ctx, url, { x: frame.x + 22, y: frame.y + 22, size: frame.size - 44 });

  // Franja inferior verde con la leyenda.
  const band = { y: frame.y + frame.size + 36, height: H - (frame.y + frame.size + 36) - 34 };
  ctx.fillStyle = PITCH_900;
  ctx.beginPath();
  ctx.roundRect(34, band.y, W - 68, band.height, 22);
  ctx.fill();
  ctx.fillStyle = GOLD;
  ctx.font = `600 40px ${FONT_MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText('FICHA TÉCNICA', W / 2, band.y + band.height / 2 + 2);
  return canvas;
}
