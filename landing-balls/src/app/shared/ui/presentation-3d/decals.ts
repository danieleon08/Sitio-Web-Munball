import { BallDecal, DecalFont } from './ball-designs';

/**
 * Dibuja en un canvas (atlas) los textos impresos de un balón.
 * Cada texto ocupa una franja del atlas de 1024 px de ancho; el shader la proyecta sobre la esfera.
 */

export const ATLAS_WIDTH = 1024;
export const ATLAS_HEIGHT = 4096;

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
  impact: {
    family: 'Impact, Haettenschweiler, "Arial Narrow", "Roboto Condensed", sans-serif',
    weight: '400',
  },
  grotesk: { family: 'Arial, "Helvetica Neue", Helvetica, sans-serif', weight: '700' },
  light: { family: 'Arial, "Helvetica Neue", Helvetica, sans-serif', weight: '400' },
};

const HEAVY_FONT = FONTS.heavy.family;
const BOLD_FONT = FONTS.grotesk.family;
const SERIF_FONT = '"Times New Roman", Georgia, serif';
/** Letras del Crack: palo seco muy grueso y algo condensado. */
const CRACK_FONT = '"Franklin Gothic Heavy", "Arial Black", "Helvetica Neue", Arial, sans-serif';

const fixedHeight: Partial<Record<BallDecal['kind'], number>> = {
  crack: 700,
  zamora: 384,
  privilegiado: 600,
  'jules-rimet': 720,
  chilena: 300,
  swiss: 700,
  ecas: 260,
  superball: 420,
  teamgeist: 1024,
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
    ctx.globalAlpha = decal.opacity ?? 1;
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
      case 'jules-rimet':
        drawJulesRimet(ctx, height, decal.color);
        break;
      case 'chilena':
        drawChilena(ctx, height, decal.color);
        break;
      case 'swiss':
        drawSwiss(ctx, height, decal.color, decal.fill ?? '#c9a43a');
        break;
      case 'ecas':
        drawEcas(ctx, height, decal.color);
        break;
      case 'superball':
        drawSuperball(ctx, height, decal.color);
        break;
      case 'teamgeist':
        drawTeamgeist(ctx, height, decal.color, decal.fill ?? '#c9a64a');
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

/** Espaciado entre letras en px para un tamaño dado (el de la tipografía más el del texto). */
function trackingFor(font: DecalFont, size: number, extra = 0): number {
  return (FONTS[font].tracking ?? 0) * (size / 100) + extra * size;
}

function measure(
  ctx: CanvasRenderingContext2D,
  text: string,
  font: DecalFont,
  size: number,
  extra = 0,
): number {
  ctx.font = fontFor(font, size);
  const tracking = trackingFor(font, size, extra);
  return ctx.measureText(text).width + tracking * Math.max(0, [...text].length - 1);
}

function layoutText(ctx: CanvasRenderingContext2D, decal: BallDecal): TextLayout {
  const font = decal.font ?? 'heavy';
  const rows = (decal.text ?? '').split('\n');
  const base = 100;
  const sizes = rows.map((_, i) => (i === 0 ? base : base * (decal.sub ?? 1)));
  const widest = Math.max(
    ...rows.map((row, i) =>
      row === RULE ? 0 : measure(ctx, row, font, sizes[i], decal.tracking) / sizes[i],
    ),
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
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  let y = PADDING;
  const widest = Math.max(
    ...layout.lines.map((line) =>
      line.text === RULE ? 0 : measure(ctx, line.text, font, line.size, decal.tracking),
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
    const width = measure(ctx, line.text, font, line.size, decal.tracking);
    ctx.font = fontFor(font, line.size);
    let x = (ATLAS_WIDTH - width) / 2;
    const cy = y + lineHeight / 2;
    const spacing = trackingFor(font, line.size, decal.tracking);
    for (const char of [...line.text]) {
      if (decal.outline) {
        ctx.lineWidth = line.size * (decal.stroke ?? 0.11);
        ctx.strokeStyle = decal.color;
        ctx.strokeText(char, x, cy);
        // `fill: 'none'`: solo el contorno (letras huecas sobre el cuero).
        if (decal.fill !== 'none') {
          ctx.fillStyle = decal.fill ?? '#ffffff';
          ctx.fillText(char, x, cy);
        }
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
 * "CRACK" como en el original: letras muy gruesas encerradas en una lente (las del centro más
 * altas que las de los extremos) y "MR" pequeño debajo, entre la A y la segunda C.
 */
function drawCrack(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  const letters = ['C', 'R', 'A', 'C', 'K'];
  const size = 300;
  ctx.font = `900 ${size}px ${CRACK_FONT}`;
  const widths = letters.map((letter) => ctx.measureText(letter).width * 0.86);
  const gap = size * 0.01;
  const total = widths.reduce((sum, w) => sum + w, 0) + gap * (letters.length - 1);
  const scale = Math.min(1, (ATLAS_WIDTH - 40) / total);
  ctx.save();
  ctx.translate(ATLAS_WIDTH / 2, height * 0.47);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  // Alto de cada letra según la lente: 1 en el centro y menos hacia los extremos.
  let x = -total / 2;
  letters.forEach((letter, i) => {
    const w = widths[i];
    const u = (x + w / 2) / (total / 2);
    const tall = 2.05 * Math.sqrt(Math.max(0, 1 - u * u * 0.8));
    ctx.save();
    ctx.translate(x + w / 2, 0);
    ctx.scale(0.86, tall);
    ctx.lineWidth = size * 0.03;
    ctx.strokeText(letter, 0, size * 0.04);
    ctx.fillText(letter, 0, size * 0.04);
    ctx.restore();
    x += w + gap;
  });
  ctx.font = `700 ${size * 0.2}px ${HEAVY_FONT}`;
  // Entre la A y la segunda C.
  const betweenAC = -total / 2 + widths[0] + widths[1] + widths[2] + gap * 2.5;
  ctx.fillText('MR', betweenAC, size * 0.66);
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

/**
 * Sello del Crack original: "PRIVILEGIADO" recto y, debajo, el óvalo con "MODELO" en arco,
 * "Nº607" al centro, "INDUSTRIAL" en arco por debajo y una estrella a cada lado.
 */
function drawPrivilegiado(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const cx = ATLAS_WIDTH / 2;
  ctx.font = `700 92px ${BOLD_FONT}`;
  ctx.fillText('PRIVILEGIADO', cx, height * 0.18);
  arcText(ctx, 'MODELO', `700 80px ${BOLD_FONT}`, cx, height * 0.48, 300, 6);
  ctx.font = `700 74px ${BOLD_FONT}`;
  ctx.fillText('Nº607', cx, height * 0.68);
  arcText(ctx, 'INDUSTRIAL', `700 70px ${BOLD_FONT}`, cx, height * 0.8, 300, 4, true);
  for (const side of [-1, 1]) star(ctx, cx + side * 300, height * 0.62, 34);
}

/**
 * Panel superior del Crack: el dibujo de un balón de 32 paneles con "CAMPEONATO MUNDIAL DE FUTBOL"
 * recto encima de su mitad de abajo y "COPA JULES RIMET 1962" en arco por debajo.
 */
function drawJulesRimet(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  const cx = ATLAS_WIDTH / 2;
  const r = height * 0.3;
  const cy = height * 0.36;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 7;
  ctx.lineJoin = 'round';
  // Balón: círculo con un pentágono al centro y costuras hacia el borde.
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const pent = (scale: number, rot: number) =>
    Array.from({ length: 5 }, (_, k): [number, number] => {
      const a = rot + (k * 2 * Math.PI) / 5 - Math.PI / 2;
      return [cx + Math.cos(a) * r * scale, cy - r * 0.08 + Math.sin(a) * r * scale];
    });
  const inner = pent(0.3, 0);
  ctx.beginPath();
  inner.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.stroke();
  const outer = pent(0.72, Math.PI / 5);
  inner.forEach(([x, y], k) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    const [ox, oy] = pent(0.62, 0)[k];
    ctx.lineTo(ox, oy);
    ctx.lineTo(...outer[k]);
    ctx.moveTo(ox, oy);
    ctx.lineTo(...outer[(k + 4) % 5]);
    ctx.stroke();
  });
  ctx.restore();
  // Franja clara para el texto, sobre la mitad de abajo del dibujo.
  const textY = cy + r * 0.42;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillRect(cx - r * 1.05, textY - 52, r * 2.1, 64);
  ctx.globalCompositeOperation = 'source-over';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 50px ${BOLD_FONT}`;
  ctx.fillText('CAMPEONATO MUNDIAL DE FUTBOL', cx, textY);
  arcText(ctx, 'COPA JULES RIMET 1962', `700 58px ${BOLD_FONT}`, cx, height * 0.9, 560, 3, true);
}

/** Insignia ovalada "CHILENA" del panel de arriba del Crack. */
function drawChilena(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  const cx = ATLAS_WIDTH / 2;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, height / 2, 300, height * 0.36, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 92px ${SERIF_FONT}`;
  ctx.fillText('CHILENA', cx, height / 2 + 6);
}

/** Escudo del Swiss World Champion: "SUISSE" en un rótulo y la cruz blanca en un cuadrado. */
function drawSwiss(
  ctx: CanvasRenderingContext2D,
  height: number,
  color: string,
  paper: string,
): void {
  const cx = ATLAS_WIDTH / 2;
  const w = 560;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 16;
  // Rótulo.
  ctx.strokeRect(cx - w / 2, 30, w, 150);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 112px ${SERIF_FONT}`;
  ctx.fillText('SUISSE', cx, 110);
  // Cuadrado oscuro con la cruz.
  const top = 210;
  const side = height - top - 30;
  ctx.fillRect(cx - w / 2, top, w, side);
  ctx.fillStyle = paper;
  const arm = side * 0.2;
  const len = side * 0.66;
  const my = top + side / 2;
  ctx.fillRect(cx - arm / 2, my - len / 2, arm, len);
  ctx.fillRect(cx - len / 2, my - arm / 2, len, arm);
}

/** Sello del Federale 102: "E.C.A.S." en cursiva, el atleta en un triángulo y "Roma". */
function drawEcas(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textBaseline = 'middle';
  const cy = height * 0.58;
  ctx.textAlign = 'right';
  ctx.font = `italic 700 78px ${SERIF_FONT}`;
  ctx.fillText('E.C.A.S.', 380, cy + 18);
  ctx.textAlign = 'left';
  ctx.fillText('Roma', 690, cy + 18);
  // Triángulo con un atleta lanzando, en silueta.
  const cx = 535;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(cx - 130, cy + 70);
  ctx.lineTo(cx + 120, cy + 70);
  ctx.lineTo(cx + 40, cy - 110);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 16;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Cuerpo inclinado, piernas abiertas y brazos estirados con la jabalina.
  ctx.moveTo(cx - 20, cy - 30);
  ctx.lineTo(cx + 25, cy + 15);
  ctx.moveTo(cx + 25, cy + 15);
  ctx.lineTo(cx - 40, cy + 62);
  ctx.moveTo(cx + 25, cy + 15);
  ctx.lineTo(cx + 90, cy + 60);
  ctx.moveTo(cx - 20, cy - 30);
  ctx.lineTo(cx - 85, cy - 5);
  ctx.moveTo(cx - 20, cy - 30);
  ctx.lineTo(cx + 40, cy - 70);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx - 150, cy + 30);
  ctx.lineTo(cx + 150, cy - 130);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - 32, cy - 52, 18, 0, Math.PI * 2);
  ctx.fill();
}

/** "Superball" en cursiva gruesa con el arco que sale de la S y pasa por encima del nombre. */
function drawSuperball(ctx: CanvasRenderingContext2D, height: number, color: string): void {
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `italic 700 190px ${FONTS.script.family}`;
  const width = ctx.measureText('Superball').width;
  const scale = Math.min(1, 860 / width);
  ctx.save();
  ctx.translate(ATLAS_WIDTH / 2, height * 0.86);
  ctx.scale(scale, scale);
  ctx.lineWidth = 6;
  ctx.strokeText('Superball', 0, 0);
  ctx.fillText('Superball', 0, 0);
  ctx.restore();
  // Arco: nace sobre la S, pasa por encima del nombre y baja hasta la última L.
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ATLAS_WIDTH / 2 - 330, height * 0.5);
  ctx.bezierCurveTo(
    ATLAS_WIDTH / 2 - 150,
    height * 0.02,
    ATLAS_WIDTH / 2 + 300,
    height * 0.0,
    ATLAS_WIDTH / 2 + 430,
    height * 0.62,
  );
  ctx.lineWidth = 26;
  ctx.stroke();
}

/** Emblema del +Teamgeist: círculo con "+TEAMGEIST" al centro y dos arcos, arriba y abajo. */
function drawTeamgeist(
  ctx: CanvasRenderingContext2D,
  height: number,
  color: string,
  gold: string,
): void {
  const cx = ATLAS_WIDTH / 2;
  const cy = height / 2;
  const r = height * 0.44;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 14;
  ctx.stroke();
  // Arcos gruesos (negro con filete dorado) arriba y abajo del nombre.
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(cx, cy + side * r * 0.42);
    ctx.scale(1, side);
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r * 0.42, 0, Math.PI * 1.1, Math.PI * 1.9);
    ctx.lineWidth = 46;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r * 0.42 - 30, 0, Math.PI * 1.12, Math.PI * 1.88);
    ctx.lineWidth = 8;
    ctx.strokeStyle = gold;
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `italic 900 ${r * 0.3}px ${HEAVY_FONT}`;
  ctx.fillText('+TEAMGEIST', cx, cy + 4);
}

/** Estrella de cinco puntas rellena. */
function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.beginPath();
  for (let k = 0; k < 10; k++) {
    const rr = k % 2 === 0 ? r : r * 0.42;
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    if (k === 0) ctx.moveTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
    else ctx.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a));
  }
  ctx.closePath();
  ctx.fill();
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
