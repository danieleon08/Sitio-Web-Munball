import { Ball } from '../../../core/models/ball.model';

/**
 * Tarjeta impresa que va en el frente de la caja plástica, como en la foto del producto:
 * cartel del Mundial a la izquierda, "Sede Año - Campeón: PAÍS" y la final con banderas y marcador.
 */

export const LABEL_WIDTH = 1400;
export const LABEL_HEIGHT = 400;

const FONT = 'Arial, "Helvetica Neue", Helvetica, sans-serif';

interface Final {
  home: string;
  away: string;
  homeScore: string;
  awayScore: string;
  note: string;
}

/** "Brasil 0-0 Italia (3-2 en penales)" → equipos, marcador y nota. */
export function parseFinal(final: string | undefined): Final | null {
  const match = final?.match(/^(.+?)\s+(\d+)-(\d+)\s+(.+?)(?:\s+\((.+)\))?$/);
  if (!match) return null;
  return {
    home: match[1],
    homeScore: match[2],
    awayScore: match[3],
    away: match[4],
    note: match[5] ?? '',
  };
}

/** Anfitriones de una sede compuesta: "Canadá, Estados Unidos y México" → 3 países. */
function hostsOf(host: string): string[] {
  return host.split(/,\s*|\s+y\s+/).filter(Boolean);
}

export function drawLabel(ball: Ball, ballColor: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = LABEL_WIDTH;
  canvas.height = LABEL_HEIGHT;
  const ctx = canvas.getContext('2d')!;
  const { worldCup } = ball;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, LABEL_WIDTH, LABEL_HEIGHT);
  ctx.strokeStyle = '#d8d8d4';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, LABEL_WIDTH - 4, LABEL_HEIGHT - 4);

  drawPoster(ctx, 22, 22, 250, LABEL_HEIGHT - 44, worldCup.year, ballColor);

  const left = 300;
  const right = LABEL_WIDTH - 30;
  const center = (left + right) / 2;

  ctx.fillStyle = '#1f1f1f';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const title = worldCup.champion
    ? `${worldCup.host} ${worldCup.year} - Campeón: ${worldCup.champion.toUpperCase()}`
    : `${worldCup.host} ${worldCup.year}`;
  fitText(ctx, title, center, 84, right - left, 62, '700');

  const final = parseFinal(worldCup.final);
  if (final) {
    const columns = [center - 250, center + 250];
    drawTeam(ctx, final.home, final.homeScore, columns[0]);
    drawTeam(ctx, final.away, final.awayScore, columns[1]);
    ctx.fillStyle = '#333333';
    ctx.font = `400 40px ${FONT}`;
    ctx.fillText('vs.', center, 240);
    if (final.note) {
      ctx.fillStyle = '#777777';
      fitText(ctx, final.note, center, 290, 230, 24, '400');
    }
  } else {
    const hosts = hostsOf(worldCup.host);
    const step = Math.min(300, (right - left) / Math.max(hosts.length, 1));
    hosts.forEach((name, i) => {
      drawTeam(ctx, name, '', center + (i - (hosts.length - 1) / 2) * step);
    });
    ctx.fillStyle = '#555555';
    ctx.font = `400 30px ${FONT}`;
    ctx.fillText(`${worldCup.teams} selecciones`, center, 372);
  }
  return canvas;
}

function drawTeam(ctx: CanvasRenderingContext2D, name: string, score: string, x: number): void {
  ctx.fillStyle = '#333333';
  fitText(ctx, name, x, 150, 300, 32, '400');
  const w = 180;
  const h = 120;
  drawFlag(ctx, name, x - w / 2, 172, w, h);
  ctx.strokeStyle = '#bdbdb8';
  ctx.lineWidth = 2;
  ctx.strokeRect(x - w / 2, 172, w, h);
  if (score) {
    ctx.fillStyle = '#222222';
    ctx.font = `400 34px ${FONT}`;
    ctx.fillText(score, x, 338);
  }
}

function fitText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  size: number,
  weight: string,
): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const width = ctx.measureText(text).width;
  if (width > maxWidth) {
    ctx.font = `${weight} ${Math.floor((size * maxWidth) / width)}px ${FONT}`;
  }
  ctx.fillText(text, x, y);
}

/** Cartel azul del Mundial: globo terráqueo, el balón y el año. */
function drawPoster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  year: number,
  ballColor: string,
): void {
  const gradient = ctx.createLinearGradient(x, y, x, y + h);
  gradient.addColorStop(0, '#3f8fd6');
  gradient.addColorStop(1, '#0f4c8c');
  ctx.fillStyle = gradient;
  ctx.fillRect(x, y, w, h);

  // Globo.
  const gx = x + w * 0.42;
  const gy = y + h * 0.42;
  const r = w * 0.3;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.beginPath();
  ctx.arc(gx, gy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2d76bd';
  ctx.lineWidth = 3;
  for (const k of [-0.6, 0, 0.6]) {
    ctx.beginPath();
    ctx.ellipse(gx, gy, Math.abs(r * k) || 1, r, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - r * Math.sqrt(1 - k * k), gy + r * k);
    ctx.lineTo(gx + r * Math.sqrt(1 - k * k), gy + r * k);
    ctx.stroke();
  }

  // Balón.
  ctx.fillStyle = ballColor;
  ctx.strokeStyle = '#1b1b1b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(gx + r * 0.95, gy - r * 0.85, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = `700 22px ${FONT}`;
  ctx.fillText('COPA DEL MUNDO', x + w / 2, y + h - 62);
  ctx.font = `900 46px ${FONT}`;
  ctx.fillText(String(year), x + w / 2, y + h - 18);
}

// ---------------------------------------------------------------------------
// Banderas (simplificadas) de finalistas y anfitriones
// ---------------------------------------------------------------------------

type Ctx = CanvasRenderingContext2D;

const normalize = (name: string) => name.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

function horizontal(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  weights?: number[],
): void {
  const parts = weights ?? colors.map(() => 1);
  const total = parts.reduce((a, b) => a + b, 0);
  let top = y;
  colors.forEach((c, i) => {
    const bh = (h * parts[i]) / total;
    ctx.fillStyle = c;
    ctx.fillRect(x, top, w, bh + 0.5);
    top += bh;
  });
}

function vertical(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[],
  weights?: number[],
): void {
  const parts = weights ?? colors.map(() => 1);
  const total = parts.reduce((a, b) => a + b, 0);
  let leftEdge = x;
  colors.forEach((c, i) => {
    const bw = (w * parts[i]) / total;
    ctx.fillStyle = c;
    ctx.fillRect(leftEdge, y, bw + 0.5, h);
    leftEdge += bw;
  });
}

function sun(ctx: Ctx, cx: number, cy: number, r: number): void {
  ctx.fillStyle = '#f6b40e';
  ctx.beginPath();
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    const rr = i % 2 ? r : r * 1.6;
    ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#85340a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.8, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawFlag(
  ctx: Ctx,
  country: string,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  switch (normalize(country)) {
    case 'brasil': {
      ctx.fillStyle = '#009c3b';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#ffdf00';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, y + h * 0.08);
      ctx.lineTo(x + w * 0.92, y + h * 0.5);
      ctx.lineTo(x + w * 0.5, y + h * 0.92);
      ctx.lineTo(x + w * 0.08, y + h * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#002776';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.5, h * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = h * 0.04;
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 1.1, h * 0.66, Math.PI * 1.32, Math.PI * 1.68);
      ctx.stroke();
      break;
    }
    case 'argentina':
      horizontal(ctx, x, y, w, h, ['#74acdf', '#ffffff', '#74acdf']);
      sun(ctx, x + w / 2, y + h / 2, h * 0.09);
      break;
    case 'uruguay': {
      horizontal(
        ctx,
        x,
        y,
        w,
        h,
        Array.from({ length: 9 }, (_, i) => (i % 2 ? '#0038a8' : '#ffffff')),
      );
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, w * 0.38, h * (5 / 9));
      sun(ctx, x + w * 0.19, y + h * (2.5 / 9), h * 0.09);
      break;
    }
    case 'italia':
      vertical(ctx, x, y, w, h, ['#009246', '#ffffff', '#ce2b37']);
      break;
    case 'francia':
      vertical(ctx, x, y, w, h, ['#0055a4', '#ffffff', '#ef4135']);
      break;
    case 'mexico': {
      vertical(ctx, x, y, w, h, ['#006847', '#ffffff', '#ce1126']);
      ctx.fillStyle = '#8c5a2b';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, h * 0.13, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'checoslovaquia': {
      horizontal(ctx, x, y, w, h, ['#ffffff', '#d7141a']);
      ctx.fillStyle = '#11457e';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w / 2, y + h / 2);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'hungria':
      horizontal(ctx, x, y, w, h, ['#cd2a3e', '#ffffff', '#436f4d']);
      break;
    case 'alemania':
    case 'alemania federal':
      horizontal(ctx, x, y, w, h, ['#000000', '#dd0000', '#ffce00']);
      break;
    case 'paises bajos':
      horizontal(ctx, x, y, w, h, ['#ae1c28', '#ffffff', '#21468b']);
      break;
    case 'espana':
      horizontal(ctx, x, y, w, h, ['#aa151b', '#f1bf00', '#aa151b'], [1, 2, 1]);
      break;
    case 'suecia': {
      ctx.fillStyle = '#006aa7';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#fecc00';
      ctx.fillRect(x + w * 0.31, y, w * 0.12, h);
      ctx.fillRect(x, y + h * 0.4, w, h * 0.2);
      break;
    }
    case 'inglaterra': {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#ce1124';
      ctx.fillRect(x + w * 0.44, y, w * 0.12, h);
      ctx.fillRect(x, y + h * 0.41, w, h * 0.18);
      break;
    }
    case 'croacia': {
      horizontal(ctx, x, y, w, h, ['#ff0000', '#ffffff', '#171796']);
      const s = h * 0.075;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 5; col++) {
          ctx.fillStyle = (row + col) % 2 ? '#ffffff' : '#ff0000';
          ctx.fillRect(x + w / 2 - 2.5 * s + col * s, y + h * 0.3 + row * s, s, s);
        }
      }
      break;
    }
    case 'canada': {
      vertical(ctx, x, y, w, h, ['#d52b1e', '#ffffff', '#d52b1e'], [1, 2, 1]);
      mapleLeaf(ctx, x + w / 2, y + h / 2, h * 0.32);
      break;
    }
    case 'estados unidos': {
      horizontal(
        ctx,
        x,
        y,
        w,
        h,
        Array.from({ length: 13 }, (_, i) => (i % 2 ? '#ffffff' : '#b22234')),
      );
      ctx.fillStyle = '#3c3b6e';
      ctx.fillRect(x, y, w * 0.4, h * (7 / 13));
      ctx.fillStyle = '#ffffff';
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
          ctx.beginPath();
          ctx.arc(
            x + w * 0.035 + col * w * 0.063,
            y + h * 0.055 + row * h * 0.1,
            h * 0.016,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        }
      }
      break;
    }
    default: {
      ctx.fillStyle = '#e4e4e0';
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#555555';
      ctx.font = `700 ${h * 0.4}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(country.slice(0, 3).toUpperCase(), x + w / 2, y + h / 2);
    }
  }
  ctx.restore();
}

function mapleLeaf(ctx: Ctx, cx: number, cy: number, r: number): void {
  // Hoja simplificada: estrella de 11 puntas irregular con tallo.
  const points = [
    [0, -1],
    [0.17, -0.62],
    [0.42, -0.72],
    [0.34, -0.3],
    [0.78, -0.45],
    [0.66, -0.15],
    [0.86, 0.02],
    [0.42, 0.3],
    [0.5, 0.48],
    [0.06, 0.42],
    [0.06, 0.85],
    [-0.06, 0.85],
    [-0.06, 0.42],
    [-0.5, 0.48],
    [-0.42, 0.3],
    [-0.86, 0.02],
    [-0.66, -0.15],
    [-0.78, -0.45],
    [-0.34, -0.3],
    [-0.42, -0.72],
    [-0.17, -0.62],
  ];
  ctx.fillStyle = '#d52b1e';
  ctx.beginPath();
  points.forEach(([px, py], i) =>
    i ? ctx.lineTo(cx + px * r, cy + py * r) : ctx.moveTo(cx + px * r, cy + py * r),
  );
  ctx.closePath();
  ctx.fill();
}
