import { BallDecal, DecalFont } from './ball-designs';

/**
 * Dibuja en un canvas (atlas) los textos impresos de un balón.
 * Cada texto ocupa una franja del atlas de 1024 px de ancho; el shader la proyecta sobre la esfera.
 */

export const ATLAS_WIDTH = 1024;
export const ATLAS_HEIGHT = 2048;

export interface DecalCell {
  /** Rectángulo en coordenadas uv del atlas (origen abajo a la izquierda): x, y, ancho, alto. */
  rect: [number, number, number, number];
  /** Alto / ancho de la franja. */
  aspect: number;
}

const FONTS: Record<
  DecalFont,
  { family: string; weight: string; style?: string; tracking?: number }
> = {
  heavy: { family: '"Arial Black", "Helvetica Neue", Arial, sans-serif', weight: '900' },
  condensed: {
    family: '"Arial Narrow", "Roboto Condensed", Arial, sans-serif',
    weight: '700',
    tracking: 2,
  },
  serif: { family: 'Georgia, "Times New Roman", serif', weight: '700' },
  book: { family: '"Times New Roman", Georgia, serif', weight: '400' },
  etruscan: {
    family: '"Copperplate Gothic Bold", "Felix Titling", "Times New Roman", serif',
    weight: '700',
    tracking: 4,
  },
  rounded: {
    family: '"Arial Rounded MT Bold", "Segoe UI", Arial, sans-serif',
    weight: '400',
    tracking: 6,
  },
  roman: { family: '"Times New Roman", Georgia, serif', weight: '400', tracking: 14 },
  italic: {
    family: '"Arial Black", "Helvetica Neue", Arial, sans-serif',
    weight: '900',
    style: 'italic',
  },
  script: {
    family: '"Brush Script MT", "Segoe Script", "Lucida Handwriting", cursive',
    weight: '700',
    style: 'italic',
  },
  pixel: { family: '"Courier New", Consolas, monospace', weight: '700', tracking: 10 },
};

const DISPLAY_FONT =
  '"Cooper Black", "Arial Rounded MT Bold", "Arial Black", "Helvetica Neue", Arial, sans-serif';
const HEAVY_FONT = FONTS.heavy.family;

const fixedHeight: Partial<Record<BallDecal['kind'], number>> = {
  crack: 400,
  zamora: 384,
  privilegiado: 420,
  signatures: 560,
};

export function drawDecalAtlas(decals: readonly BallDecal[]): {
  canvas: HTMLCanvasElement;
  cells: DecalCell[];
} {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_WIDTH;
  canvas.height = ATLAS_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const cells: DecalCell[] = [];
  let y = 0;
  decals.forEach((decal, index) => {
    const layout = decal.kind === 'text' ? layoutText(ctx, decal) : null;
    const height = layout?.height ?? fixedHeight[decal.kind] ?? 256;
    if (y + height > ATLAS_HEIGHT) return;
    ctx.save();
    ctx.translate(0, y);
    ctx.beginPath();
    ctx.rect(0, 0, ATLAS_WIDTH, height);
    ctx.clip();
    switch (decal.kind) {
      case 'crack':
        drawCrack(ctx, height, decal.color);
        break;
      case 'zamora':
        drawZamora(ctx, height, decal.color);
        break;
      case 'privilegiado':
        drawPrivilegiado(ctx, height, decal.color);
        break;
      case 'signatures':
        drawSignatures(ctx, height, decal.color, index);
        break;
      case 'text':
        drawText(ctx, decal, layout!, y);
        break;
    }
    ctx.restore();
    cells.push({
      rect: [0, 1 - (y + height) / ATLAS_HEIGHT, 1, height / ATLAS_HEIGHT],
      aspect: height / ATLAS_WIDTH,
    });
    y += height;
  });
  return { canvas, cells };
}

// ---------------------------------------------------------------------------
// Texto de una o varias líneas
// ---------------------------------------------------------------------------

interface TextLayout {
  lines: { text: string; size: number }[];
  height: number;
}

const PADDING = 28;
/** Una línea con solo `---` se dibuja como una raya horizontal. */
const RULE = '---';

function fontFor(name: DecalFont, size: number): string {
  const font = FONTS[name];
  return `${font.style ?? 'normal'} ${font.weight} ${size}px ${font.family}`;
}

function measure(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: DecalFont,
  size: number,
): number {
  ctx.font = fontFor(font, size);
  const tracking = (FONTS[font].tracking ?? 0) * (size / 100);
  return ctx.measureText(text).width + tracking * Math.max(0, text.length - 1);
}

function layoutText(ctx: CanvasRenderingContext2D, decal: BallDecal): TextLayout {
  const font = decal.font ?? 'heavy';
  const rows = (decal.text ?? '').split('\n');
  const base = 100;
  const sizes = rows.map((_, i) => (i === 0 ? base : base * (decal.sub ?? 1)));
  const widest = Math.max(
    ...rows.map((row, i) => (row === RULE ? 0 : measure(ctx, row, font, sizes[i]) / sizes[i])),
  );
  // Escala para que la línea más ancha ocupe el ancho útil, sin pasarse de alto.
  let scale = (ATLAS_WIDTH - PADDING * 2) / Math.max(widest, 0.01);
  const totalAt = (s: number) =>
    sizes.reduce((sum, size) => sum + (size / base) * s * 1.12, 0) + PADDING * 2;
  scale = Math.min(scale, 360);
  while (totalAt(scale) > 640 && scale > 20) scale *= 0.95;
  const lines = rows.map((text, i) => ({ text, size: (sizes[i] / base) * scale }));
  return { lines, height: Math.ceil(totalAt(scale)) };
}

function drawText(
  ctx: CanvasRenderingContext2D,
  decal: BallDecal,
  layout: TextLayout,
  top: number,
): void {
  const font = decal.font ?? 'heavy';
  const tracking = FONTS[font].tracking ?? 0;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  let y = PADDING;
  const widest = Math.max(
    ...layout.lines.map((line) =>
      line.text === RULE ? 0 : measure(ctx, line.text, font, line.size),
    ),
  );
  for (const line of layout.lines) {
    const lineHeight = line.size * 1.12;
    if (line.text === RULE) {
      ctx.fillStyle = decal.color;
      ctx.fillRect(
        (ATLAS_WIDTH - widest * 0.9) / 2,
        y + lineHeight / 2 - line.size * 0.035,
        widest * 0.9,
        line.size * 0.07,
      );
      y += lineHeight;
      continue;
    }
    const width = measure(ctx, line.text, font, line.size);
    ctx.font = fontFor(font, line.size);
    let x = (ATLAS_WIDTH - width) / 2;
    const cy = y + lineHeight / 2;
    const spacing = tracking * (line.size / 100);
    for (const char of [...line.text]) {
      if (decal.outline) {
        ctx.lineWidth = line.size * 0.11;
        ctx.strokeStyle = decal.color;
        ctx.strokeText(char, x, cy);
        ctx.fillStyle = decal.fill ?? '#ffffff';
        ctx.fillText(char, x, cy);
      } else {
        ctx.fillStyle = decal.color;
        ctx.fillText(char, x, cy);
      }
      x += ctx.measureText(char).width + spacing;
    }
    y += lineHeight;
  }
  if (font === 'pixel') pixelate(ctx, top, layout.height);
}

/** Convierte lo dibujado en bloques, como la tipografía pixelada del Telstar 18. */
function pixelate(ctx: CanvasRenderingContext2D, top: number, height: number): void {
  const block = 12;
  // getImageData/putImageData ignoran la transformación: se usan coordenadas absolutas.
  const image = ctx.getImageData(0, top, ATLAS_WIDTH, height);
  const out = ctx.createImageData(ATLAS_WIDTH, height);
  for (let by = 0; by < height; by += block) {
    for (let bx = 0; bx < ATLAS_WIDTH; bx += block) {
      const sx = Math.min(ATLAS_WIDTH - 1, bx + block / 2);
      const sy = Math.min(height - 1, by + block / 2);
      const i = (sy * ATLAS_WIDTH + sx) * 4;
      for (let y = by; y < Math.min(height, by + block - 1); y++) {
        for (let x = bx; x < Math.min(ATLAS_WIDTH, bx + block - 1); x++) {
          const o = (y * ATLAS_WIDTH + x) * 4;
          out.data[o] = image.data[i];
          out.data[o + 1] = image.data[i + 1];
          out.data[o + 2] = image.data[i + 2];
          out.data[o + 3] = image.data[i + 3] > 90 ? 255 : 0;
        }
      }
    }
  }
  ctx.putImageData(out, 0, top);
}

// ---------------------------------------------------------------------------
// Sellos del Crack
// ---------------------------------------------------------------------------

/**
 * "CRACK" como en la réplica: letras gruesas y redondeadas sobre una ligera onda,
 * con la mascota (un fantasmita con ojos) entre la A y la segunda C.
 */
function drawCrack(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  const glyphs = ['C', 'R', 'A', 'ghost', 'C', 'K'] as const;
  const size = 300;
  ctx.font = `900 ${size}px ${DISPLAY_FONT}`;
  const ghostWidth = size * 0.42;
  const gap = size * 0.015;
  const widths = glyphs.map((glyph) =>
    glyph === 'ghost' ? ghostWidth : ctx.measureText(glyph).width,
  );
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * (glyphs.length - 1);
  const stretchY = 1.3;
  const scale = Math.min(1, (ATLAS_WIDTH - 50) / total);

  ctx.save();
  ctx.translate(ATLAS_WIDTH / 2, height / 2);
  ctx.scale(scale, scale * stretchY);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineJoin = 'round';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';

  let x = -total / 2;
  glyphs.forEach((glyph, i) => {
    const w = widths[i];
    const wave = Math.sin(((i + 0.5) / glyphs.length) * Math.PI) * -10;
    if (glyph === 'ghost') {
      drawGhost(ctx, x + w / 2, wave - size * 0.02, w * 0.5, color);
    } else {
      ctx.save();
      ctx.translate(x, wave);
      ctx.rotate((i - 2.5) * 0.015);
      ctx.lineWidth = size * 0.025;
      ctx.strokeText(glyph, 0, 0);
      ctx.fillText(glyph, 0, 0);
      ctx.restore();
    }
    x += w + gap;
  });
  ctx.restore();
}

function drawGhost(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
): void {
  ctx.save();
  ctx.lineWidth = r * 0.2;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r * 1.1);
  ctx.lineTo(cx - r, cy - r * 0.15);
  ctx.arc(cx, cy - r * 0.15, r, Math.PI, 0);
  ctx.lineTo(cx + r, cy + r * 1.1);
  const waves = 3;
  for (let i = 0; i < waves; i++) {
    const x0 = cx + r - ((2 * r) / waves) * i;
    const x1 = x0 - (2 * r) / waves;
    ctx.quadraticCurveTo((x0 + x1) / 2, cy + r * 0.7, x1, cy + r * 1.1);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = color;
  for (const dx of [-0.38, 0.38]) {
    ctx.beginPath();
    ctx.ellipse(cx + dx * r, cy - r * 0.2, r * 0.17, r * 0.27, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** "FABRICANTE" pequeño y "ZAMORA" grande, en arco, como en el panel superior de la réplica. */
function drawZamora(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'center';
  arcText(ctx, 'FABRICANTE', `900 92px ${HEAVY_FONT}`, ATLAS_WIDTH / 2, height * 0.3, 1000, 6);
  const zamora = arcText(
    ctx,
    'ZAMORA',
    `900 180px ${HEAVY_FONT}`,
    ATLAS_WIDTH / 2 + 40,
    height * 0.86,
    1400,
    4,
  );

  // Flecha a la izquierda de "ZAMORA".
  const ax = zamora.start - 24;
  const ay = height * 0.86 - 62;
  ctx.beginPath();
  ctx.moveTo(ax, ay - 46);
  ctx.lineTo(ax - 70, ay);
  ctx.lineTo(ax, ay + 46);
  ctx.lineTo(ax, ay + 22);
  ctx.lineTo(ax - 28, ay);
  ctx.lineTo(ax, ay - 22);
  ctx.closePath();
  ctx.fill();
}

/** Sello ovalado del Crack original: "PRIVILEGIADO", "MODELO Nº 607" e "INDUSTRIAL". */
function drawPrivilegiado(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = ATLAS_WIDTH / 2;
  arcText(ctx, 'PRIVILEGIADO', `900 82px ${HEAVY_FONT}`, cx, height * 0.27, 760, 4);
  ctx.font = `900 96px ${HEAVY_FONT}`;
  ctx.fillText('MODELO Nº607', cx, height * 0.62);
  arcText(ctx, 'INDUSTRIAL', `900 82px ${HEAVY_FONT}`, cx, height * 0.8, 760, 4, true);
}

/** Garabatos con forma de firmas: un balón firmado por el plantel. */
function drawSignatures(
  ctx: CanvasRenderingContext2D,
  height: number,
  color: string,
  seed: number,
): void {
  let state = 97 + seed * 31;
  const random = () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
  const syllables = [
    'ma',
    'ri',
    'lo',
    'ger',
    'hel',
    'mut',
    'fritz',
    'wal',
    'ter',
    'ot',
    'to',
    'kar',
    'hans',
    'ber',
    'tu',
    'ran',
    'eck',
    'kohl',
  ];
  const word = () =>
    Array.from(
      { length: 2 + Math.floor(random() * 2) },
      () => syllables[Math.floor(random() * syllables.length)],
    ).join('');
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.78;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rows = 6;
  for (let i = 0; i < rows; i++) {
    const size = 64 + random() * 30;
    ctx.font = `italic 400 ${size}px ${FONTS.script.family}`;
    const name = word();
    const text =
      name.charAt(0).toUpperCase() + name.slice(1) + ' ' + word().charAt(0).toUpperCase() + '.';
    ctx.save();
    ctx.translate(140 + random() * 744, 50 + (i + 0.5) * ((height - 100) / rows));
    ctx.rotate((random() - 0.5) * 0.5);
    ctx.fillText(text, 0, 0);
    // Rúbrica.
    ctx.lineWidth = 3;
    ctx.beginPath();
    const w = ctx.measureText(text).width;
    ctx.moveTo(-w / 2, size * 0.45);
    ctx.bezierCurveTo(-w / 4, size * 0.75, w / 4, size * 0.2, w / 2 + 20, size * 0.5);
    ctx.stroke();
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

/** Escribe texto sobre un arco: convexo (∩) o, con `below`, cóncavo (∪). Devuelve sus extremos en x. */
function arcText(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: string,
  cx: number,
  baseline: number,
  radius: number,
  tracking: number,
  below = false,
): { start: number; end: number } {
  ctx.font = font;
  const chars = [...text];
  const widths = chars.map((char) => ctx.measureText(char).width + tracking);
  const total = widths.reduce((sum, w) => sum + w, 0) - tracking;
  const sign = below ? -1 : 1;
  const centerY = baseline + sign * radius;
  let angle = -total / 2 / radius;
  chars.forEach((char, i) => {
    const half = widths[i] / 2 / radius;
    angle += half;
    ctx.save();
    ctx.translate(cx + Math.sin(angle) * radius, centerY - sign * Math.cos(angle) * radius);
    ctx.rotate(sign * angle);
    ctx.fillText(char, 0, 0);
    ctx.restore();
    angle += half;
  });
  return { start: cx - total / 2, end: cx + total / 2 };
}
