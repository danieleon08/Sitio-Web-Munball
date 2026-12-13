import { BallDesign, BallStamp, MotifName } from './ball-designs';

/**
 * Motivos que se dibujan una vez (Canvas 2D) y el shader estampa en varios puntos del balón:
 * las tríadas de los herederos del Tango en los 20 hexágonos, los triángulos del Fevernova
 * y del Jabulani en los 4 vértices de un tetraedro, el mosaico del Telstar 18 en las 6 caras…
 *
 * Cada motivo ocupa una celda de 1024 px del atlas. Se dibuja en radianes sobre la esfera
 * (proyección azimutal equidistante alrededor del centro), con el eje y hacia arriba:
 * el eje x apunta a donde indica `StampSite` y el eje y queda 90° a la izquierda.
 */

export const MOTIF_CELL = 1024;
/** Celdas del atlas (2 × 2). */
export const MOTIF_ATLAS_CELLS = 4;

type Ctx = CanvasRenderingContext2D;
type Motif = (ctx: Ctx, colors: readonly string[], size: number) => void;

const DEG = Math.PI / 180;

export function drawMotifAtlas(
  stamps: readonly BallStamp[],
  design: BallDesign,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = MOTIF_CELL * 2;
  const ctx = canvas.getContext('2d')!;
  stamps.slice(0, MOTIF_ATLAS_CELLS).forEach((stamp, cell) => {
    // La textura se sube volteada: la fila 0 (uv) es la mitad de abajo del canvas.
    const left = (cell % 2) * MOTIF_CELL;
    const top = canvas.height - (Math.floor(cell / 2) + 1) * MOTIF_CELL;
    const scale = MOTIF_CELL / 2 / stamp.size;
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, MOTIF_CELL, MOTIF_CELL);
    ctx.clip();
    ctx.setTransform(scale, 0, 0, -scale, left + MOTIF_CELL / 2, top + MOTIF_CELL / 2);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    MOTIFS[stamp.motif](ctx, design.colors, stamp.size);
    ctx.restore();
  });
  return canvas;
}

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

const polar = (r: number, angle: number): [number, number] => [
  r * Math.cos(angle),
  r * Math.sin(angle),
];

/** Generador pseudoaleatorio determinista (mismo dibujo en cada carga). */
function random(seed: number): () => number {
  let state = seed % 2147483647;
  if (state <= 0) state += 2147483646;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

/**
 * Gira el contexto para dibujar "como se ve": en los hexágonos y triángulos el eje x del motivo
 * apunta hacia arriba en la foto, así que aquí x = derecha e y = arriba de la foto.
 */
function upright(ctx: Ctx): void {
  ctx.transform(0, -1, 1, 0, 0, 0);
}

/** Repite un dibujo con simetría de giro de orden n. */
function rotated(ctx: Ctx, n: number, draw: (k: number) => void): void {
  for (let k = 0; k < n; k++) {
    ctx.save();
    ctx.rotate((k * 2 * Math.PI) / n);
    draw(k);
    ctx.restore();
  }
}

/**
 * Línea paralela al borde de una figura, por dentro: a `offset` del borde y de ancho `width`.
 * `under` es el color que queda entre la línea y el borde.
 */
function insetLine(
  ctx: Ctx,
  path: () => void,
  offset: number,
  width: number,
  color: string,
  under: string,
): void {
  ctx.save();
  path();
  ctx.clip();
  path();
  ctx.lineWidth = 2 * (offset + width / 2);
  ctx.strokeStyle = color;
  ctx.stroke();
  if (offset > width / 2) {
    path();
    ctx.lineWidth = 2 * (offset - width / 2);
    ctx.strokeStyle = under;
    ctx.stroke();
  }
  ctx.restore();
}

/** Trazo que se afina en las puntas siguiendo una curva cuadrática. */
function taperedStroke(
  ctx: Ctx,
  from: [number, number],
  control: [number, number],
  to: [number, number],
  width: number,
  peak = 0.4,
): void {
  const steps = 32;
  const left: [number, number][] = [];
  const right: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (1 - t) ** 2 * from[0] + 2 * t * (1 - t) * control[0] + t * t * to[0];
    const y = (1 - t) ** 2 * from[1] + 2 * t * (1 - t) * control[1] + t * t * to[1];
    const dx = 2 * (1 - t) * (control[0] - from[0]) + 2 * t * (to[0] - control[0]);
    const dy = 2 * (1 - t) * (control[1] - from[1]) + 2 * t * (to[1] - control[1]);
    const len = Math.hypot(dx, dy) || 1;
    const w =
      (width / 2) *
      (t < peak
        ? Math.sin((t / peak) * (Math.PI / 2))
        : Math.cos(((t - peak) / (1 - peak)) * (Math.PI / 2)));
    left.push([x - (dy / len) * w, y + (dx / len) * w]);
    right.push([x + (dy / len) * w, y - (dx / len) * w]);
  }
  ctx.beginPath();
  [...left, ...right.reverse()].forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

function polyline(ctx: Ctx, points: readonly (readonly [number, number])[], close = false): void {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  if (close) ctx.closePath();
}

// ---------------------------------------------------------------------------
// Tríadas (1986–1998)
// ---------------------------------------------------------------------------

/**
 * Hexágono del icosaedro truncado visto desde su centro: es regular, con el centro de cada lado
 * a 0,3649 rad. Los lados a 0°, 120° y 240° lindan con pentágonos; los de 60°, 180° y 300°, con
 * otros hexágonos.
 */
const HEX_APOTHEM = 0.3649;
/** Del centro de un hexágono al de un pentágono vecino. */
const HEX_TO_PENTAGON = 0.6524;

/**
 * Tríada: el hexágono (menos un margen blanco junto a las costuras) sin tres discos, uno por
 * pentágono vecino. Los discos de los pentágonos vecinos forman los "círculos" blancos del Tango.
 * `center` es la distancia del centro del hexágono al de cada disco y `radius`, su radio:
 * con `center` = HEX_TO_PENTAGON los discos son círculos alrededor de los pentágonos; más lejos
 * y más grandes, los lados de la tríada quedan casi rectos (Azteca).
 */
interface TriadShape {
  center: number;
  radius: number;
  margin: number;
}

const CIRCLES: TriadShape = { center: HEX_TO_PENTAGON, radius: 0.5, margin: 0.016 };
const QUESTRA: TriadShape = { ...CIRCLES, radius: 0.525 };
const TRICOLORE: TriadShape = { ...CIRCLES, radius: 0.515 };
/** Tango (1978, 1982): tríadas gruesas que dejan círculos blancos alrededor de los pentágonos. */
const TANGO: TriadShape = { center: HEX_TO_PENTAGON, radius: 0.535, margin: 0.011 };
/** Azteca: lados casi rectos y puntas romas. */
const AZTECA: TriadShape = { center: 1.1, radius: 0.935, margin: 0.02 };

/** Tríada con el eje x hacia un pentágono: lados cóncavos a 0°, 120° y 240°; puntas a 60°, 180° y 300°. */
function triadPath(ctx: Ctx, shape: TriadShape = CIRCLES): void {
  const { center: D, radius: rho } = shape;
  const e = HEX_APOTHEM - shape.margin;
  // Corte del disco de 0° con el lado del hexágono de 60°: p(t) = e·u + t·w, |p − (D, 0)| = rho.
  const u: [number, number] = [Math.cos(60 * DEG), Math.sin(60 * DEG)];
  const w: [number, number] = [-u[1], u[0]];
  const px = e * u[0] - D;
  const py = e * u[1];
  const b = px * w[0] + py * w[1];
  const c = px * px + py * py - rho * rho;
  const disc = Math.max(0, b * b - c);
  const t = Math.min(0, -b + Math.sqrt(disc));
  ctx.beginPath();
  for (let k = 0; k < 3; k++) {
    const rot = 120 * k * DEG;
    const turn = ([x, y]: [number, number]): [number, number] => [
      x * Math.cos(rot) - y * Math.sin(rot),
      x * Math.sin(rot) + y * Math.cos(rot),
    ];
    // Tramo recto junto a la costura de 60° (rotada), de t a −t.
    const a = turn([e * u[0] + t * w[0], e * u[1] + t * w[1]]);
    const z = turn([e * u[0] - t * w[0], e * u[1] - t * w[1]]);
    if (k === 0) ctx.moveTo(...a);
    else ctx.lineTo(...a);
    ctx.lineTo(...z);
    // Arco cóncavo del disco siguiente (a 120° de este), hasta el tramo de la costura siguiente.
    const next = turn(polar(D, 120 * DEG));
    const end = turn(
      ((): [number, number] => {
        const r2 = 120 * DEG;
        const q: [number, number] = [e * u[0] + t * w[0], e * u[1] + t * w[1]];
        return [
          q[0] * Math.cos(r2) - q[1] * Math.sin(r2),
          q[0] * Math.sin(r2) + q[1] * Math.cos(r2),
        ];
      })(),
    );
    const a1 = Math.atan2(z[1] - next[1], z[0] - next[0]);
    const a2 = Math.atan2(end[1] - next[1], end[0] - next[0]);
    let delta = a2 - a1;
    while (delta > Math.PI) delta -= 2 * Math.PI;
    while (delta <= -Math.PI) delta += 2 * Math.PI;
    ctx.arc(next[0], next[1], rho, a1, a2, delta < 0);
  }
  ctx.closePath();
}

/** Hexágono menos el margen, para recortar lo que sale de la tríada. */
function hexagonPath(ctx: Ctx, margin: number): void {
  const r = (HEX_APOTHEM - margin) / Math.cos(30 * DEG);
  polyline(
    ctx,
    [0, 1, 2, 3, 4, 5].map((k) => polar(r, (30 + 60 * k) * DEG)),
    true,
  );
}

/**
 * Tango: tríada negra y, dentro de cada círculo blanco, una línea fina paralela a su lado
 * cóncavo (junto con las de los hexágonos vecinos dibuja los 12 círculos del balón).
 */
const tango: Motif = (ctx, [ink]) => {
  ctx.save();
  hexagonPath(ctx, TANGO.margin);
  ctx.clip();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 0.017;
  rotated(ctx, 3, () => {
    ctx.beginPath();
    ctx.arc(TANGO.center, 0, TANGO.radius - 0.043, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.restore();
  ctx.fillStyle = ink;
  triadPath(ctx, TANGO);
  ctx.fill();
};

/** Azteca: tríada negra con grecas escalonadas blancas, triángulo al centro y pirámides en las puntas. */
const azteca: Motif = (ctx, [ink, paper]) => {
  const triad = () => triadPath(ctx, AZTECA);
  ctx.fillStyle = ink;
  triad();
  ctx.fill();
  insetLine(ctx, triad, 0.0105, 0.005, paper, ink);

  const lw = 0.0092;
  const rc = 0.07; // radio del triángulo central
  const vx = rc / 2;
  const vy = rc * Math.sin(60 * DEG);
  const bar = 0.121; // barra paralela a cada lado
  const barEnd = 0.097;
  ctx.strokeStyle = paper;
  ctx.fillStyle = paper;
  ctx.lineWidth = lw;
  ctx.lineJoin = 'miter';
  ctx.lineCap = 'square';

  rotated(ctx, 3, () => {
    // Marco: barra paralela al lado, diagonales hacia los vértices del triángulo central y tallo.
    polyline(ctx, [
      [vx, -vy],
      [bar, -barEnd],
      [bar, barEnd],
      [vx, vy],
    ]);
    ctx.stroke();
    polyline(ctx, [
      [bar, 0],
      [vx, 0],
    ]);
    ctx.stroke();
    // Dos grecas (espirales cuadradas) colgando de la barra, una a cada lado del tallo.
    for (const s of [1, -1]) {
      polyline(ctx, [
        [bar, s * 0.054],
        [0.054, s * 0.054],
        [0.054, s * 0.0175],
        [0.1, s * 0.0175],
        [0.1, s * 0.036],
        [0.077, s * 0.036],
      ]);
      ctx.stroke();
    }
    // Pirámide escalonada con remate, en la punta (a 60°).
    ctx.save();
    ctx.rotate(60 * DEG);
    const steps: [number, number][] = [
      [0.04, 0.188],
      [0.03, 0.205],
      [0.02, 0.222],
      [0.0105, 0.239],
    ];
    const outline: [number, number][] = [];
    for (const [w, u] of steps) outline.push([u, -w], [u + 0.017, -w]);
    outline.push([0.262, -0.0105], [0.262, 0.0105]);
    for (const [w, u] of [...steps].reverse()) outline.push([u + 0.017, w], [u, w]);
    polyline(ctx, outline, true);
    ctx.fill();
    ctx.restore();
  });
  // Triángulo central: negro con borde blanco y un punto blanco en el medio.
  ctx.fillStyle = ink;
  polyline(ctx, [polar(rc, 60 * DEG), polar(rc, 180 * DEG), polar(rc, 300 * DEG)], true);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = paper;
  polyline(ctx, [polar(0.018, 60 * DEG), polar(0.018, 180 * DEG), polar(0.018, 300 * DEG)], true);
  ctx.fill();
};

/** Etrusco: tríada algo más fina que la del Tango. */
const ETRUSCO: TriadShape = { center: HEX_TO_PENTAGON, radius: 0.44, margin: 0.012 };

/**
 * Etrusco Unico: tríada negra con un friso blanco de espirales (ola etrusca) a lo largo de cada
 * lado cóncavo y tres cabezas de león blancas, una en cada brazo, mirando hacia la punta.
 */
const etrusco: Motif = (ctx, [ink, paper]) => {
  const shape = ETRUSCO;
  const triad = () => triadPath(ctx, shape);
  ctx.fillStyle = ink;
  triad();
  ctx.fill();
  ctx.save();
  triad();
  ctx.clip();
  // Friso: banda blanca paralela a cada lado, entre dos filetes negros, con espirales encadenadas.
  const inner = shape.radius + 0.01;
  const outer = shape.radius + 0.056;
  const mid = (inner + outer) / 2;
  const curl = (outer - inner) * 0.36;
  rotated(ctx, 3, () => {
    ctx.beginPath();
    ctx.arc(shape.center, 0, mid, 0, Math.PI * 2);
    ctx.lineWidth = outer - inner;
    ctx.strokeStyle = paper;
    ctx.stroke();
    // Ola: una espiral cada `step` radianes a lo largo del arco.
    ctx.strokeStyle = ink;
    ctx.lineWidth = 0.0058;
    const step = (curl * 2.6) / mid;
    for (let a = Math.PI - 1.1; a < Math.PI + 1.1; a += step) {
      const cx = shape.center + Math.cos(a) * mid;
      const cy = Math.sin(a) * mid;
      const tangentAngle = a + Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, curl, tangentAngle, tangentAngle + Math.PI * 1.5);
      ctx.arc(cx, cy, curl * 0.45, tangentAngle + Math.PI * 1.5, tangentAngle + Math.PI * 2.6);
      ctx.stroke();
      // Cola que lleva a la espiral siguiente.
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(tangentAngle) * curl, cy + Math.sin(tangentAngle) * curl);
      const nx = shape.center + Math.cos(a + step) * mid;
      const ny = Math.sin(a + step) * mid;
      ctx.quadraticCurveTo(
        (cx + nx) / 2 - Math.cos(a) * curl * 1.4,
        (cy + ny) / 2 - Math.sin(a) * curl * 1.4,
        nx - Math.cos(tangentAngle) * curl,
        ny - Math.sin(tangentAngle) * curl,
      );
      ctx.stroke();
    }
  });
  ctx.restore();
  // Leones: uno por brazo (a 60°, 180° y 300°), mirando hacia la punta.
  rotated(ctx, 3, () => {
    ctx.save();
    ctx.rotate(60 * DEG);
    ctx.translate(0.085, 0);
    ctx.scale(1.12, 1.12);
    drawLion(ctx, ink, paper);
    ctx.restore();
  });
};

/** Cabeza de león de perfil mirando a la derecha, con la melena en mechones (≈ 0,2 rad de ancho). */
function drawLion(ctx: Ctx, ink: string, paper: string): void {
  ctx.fillStyle = paper;
  ctx.strokeStyle = ink;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Melena: mechones en llama que salen hacia atrás y hacia abajo.
  const locks: [number, number, number, number][] = [
    // [ángulo del mechón, largo, ancho, curva]
    [100, 0.1, 0.04, -0.4],
    [128, 0.11, 0.042, -0.5],
    [155, 0.115, 0.044, -0.55],
    [182, 0.112, 0.044, -0.6],
    [208, 0.105, 0.042, -0.6],
    [234, 0.098, 0.04, -0.55],
    [258, 0.09, 0.036, -0.4],
  ];
  const base: [number, number] = [-0.012, 0.004];
  for (const [angle, length, width, curl] of locks) {
    const a = angle * DEG;
    const tip: [number, number] = [base[0] + Math.cos(a) * length, base[1] + Math.sin(a) * length];
    const control: [number, number] = [
      base[0] + Math.cos(a) * length * 0.55 - Math.sin(a) * length * curl * 0.5,
      base[1] + Math.sin(a) * length * 0.55 + Math.cos(a) * length * curl * 0.5,
    ];
    ctx.fillStyle = paper;
    taperedStroke(ctx, base, control, tip, width, 0.35);
    ctx.lineWidth = 0.0035;
    ctx.beginPath();
    ctx.moveTo(base[0] + Math.cos(a) * 0.03, base[1] + Math.sin(a) * 0.03);
    ctx.quadraticCurveTo(
      control[0],
      control[1],
      base[0] + Math.cos(a) * length * 0.85,
      base[1] + Math.sin(a) * length * 0.85,
    );
    ctx.stroke();
  }

  // Cabeza: frente, hocico, boca abierta y mandíbula.
  ctx.fillStyle = paper;
  ctx.lineWidth = 0.004;
  ctx.beginPath();
  ctx.moveTo(-0.02, 0.062);
  ctx.quadraticCurveTo(0.03, 0.078, 0.06, 0.05);
  ctx.quadraticCurveTo(0.078, 0.036, 0.092, 0.03);
  ctx.quadraticCurveTo(0.1, 0.018, 0.09, 0.008);
  ctx.lineTo(0.072, 0.004);
  ctx.lineTo(0.052, -0.008);
  ctx.lineTo(0.08, -0.022);
  ctx.quadraticCurveTo(0.076, -0.04, 0.054, -0.046);
  ctx.quadraticCurveTo(0.02, -0.062, -0.02, -0.05);
  ctx.quadraticCurveTo(-0.045, -0.01, -0.02, 0.062);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rasgos.
  ctx.fillStyle = ink;
  ctx.beginPath();
  ctx.ellipse(0.04, 0.036, 0.009, 0.005, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 0.004;
  ctx.beginPath();
  ctx.moveTo(0.022, 0.052);
  ctx.quadraticCurveTo(0.042, 0.06, 0.058, 0.046);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.086, 0.022);
  ctx.lineTo(0.078, 0.016);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.052, -0.008);
  ctx.lineTo(0.028, -0.004);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.016, 0.022);
  ctx.quadraticCurveTo(0.03, 0.0, 0.016, -0.026);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.0, 0.04);
  ctx.quadraticCurveTo(-0.012, 0.0, 0.004, -0.04);
  ctx.stroke();
}

/** Questra: tríada negra con estrellas y planetas blancos, y líneas finas que siguen sus bordes. */
const questra: Motif = (ctx, [ink, paper, gray]) => {
  const shape = QUESTRA;
  const triad = () => triadPath(ctx, shape);
  // Estelas: dos líneas por fuera de cada lado, paralelas a los círculos, hasta las costuras.
  ctx.save();
  hexagonPath(ctx, shape.margin);
  ctx.clip();
  ctx.strokeStyle = ink;
  for (const [offset, width] of [
    [0.017, 0.0062],
    [0.033, 0.0048],
  ]) {
    rotated(ctx, 3, () => {
      ctx.beginPath();
      ctx.arc(shape.center, 0, shape.radius - offset, 0, Math.PI * 2);
      ctx.lineWidth = width;
      ctx.stroke();
    });
  }
  ctx.restore();
  ctx.fillStyle = ink;
  triad();
  ctx.fill();

  ctx.save();
  triad();
  ctx.clip();
  // Nebulosas grises.
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = gray;
  rotated(ctx, 3, () => {
    taperedStroke(ctx, [0.02, -0.02], [0.08, 0.05], [0.2, 0.1], 0.035);
  });
  ctx.globalAlpha = 1;
  // Estrellas de cuatro puntas, puntos y dos planetas con anillo.
  const rand = random(1994);
  ctx.fillStyle = paper;
  for (let i = 0; i < 26; i++) {
    const r = Math.sqrt(rand()) * 0.2;
    const a = rand() * Math.PI * 2;
    const [x, y] = polar(r, a);
    const s = 0.004 + rand() * rand() * 0.016;
    if (rand() < 0.55) {
      ctx.beginPath();
      ctx.arc(x, y, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const rr = k % 2 === 0 ? s : s * 0.22;
      const aa = (k * Math.PI) / 4;
      if (k === 0) ctx.moveTo(x + rr * Math.cos(aa), y + rr * Math.sin(aa));
      else ctx.lineTo(x + rr * Math.cos(aa), y + rr * Math.sin(aa));
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = paper;
  ctx.lineWidth = 0.003;
  for (const [x, y, r] of [
    [0.07, 0.045, 0.014],
    [-0.06, -0.07, 0.011],
  ]) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x, y, r * 1.9, r * 0.5, 0.5, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  insetLine(ctx, triad, 0.0085, 0.0042, paper, ink);
};

/** Tricolore: tríada azul violeta con plumas de gallo claras y las puntas en rojo. */
const tricolore: Motif = (ctx, [blue, paper, red, lilac]) => {
  const triad = () => triadPath(ctx, TRICOLORE);
  ctx.fillStyle = blue;
  triad();
  ctx.fill();
  ctx.save();
  triad();
  ctx.clip();
  // Puntas rojas.
  ctx.fillStyle = red;
  rotated(ctx, 3, () => {
    ctx.beginPath();
    ctx.arc(...polar(HEX_APOTHEM, 60 * DEG), 0.06, 0, Math.PI * 2);
    ctx.fill();
  });
  // Plumas: trazos curvos que salen de cada punta y se enroscan hacia el centro.
  rotated(ctx, 3, () => {
    ctx.fillStyle = lilac;
    ctx.globalAlpha = 0.9;
    taperedStroke(
      ctx,
      polar(0.27, 66 * DEG),
      polar(0.17, 128 * DEG),
      polar(0.035, 190 * DEG),
      0.03,
      0.35,
    );
    taperedStroke(
      ctx,
      polar(0.2, 46 * DEG),
      polar(0.15, 100 * DEG),
      polar(0.06, 150 * DEG),
      0.02,
      0.4,
    );
    ctx.fillStyle = paper;
    ctx.globalAlpha = 0.85;
    taperedStroke(
      ctx,
      polar(0.25, 68 * DEG),
      polar(0.165, 126 * DEG),
      polar(0.05, 182 * DEG),
      0.011,
      0.35,
    );
    ctx.globalAlpha = 1;
  });
  ctx.restore();
  insetLine(ctx, triad, 0.0095, 0.0048, paper, blue);
};

// ---------------------------------------------------------------------------
// Triángulos sobre un tetraedro (2002, 2010)
// ---------------------------------------------------------------------------
// En los vértices del tetraedro, el eje x apunta a otro vértice: los otros tres quedan a 0°,
// 120° y 240°, y los huecos blancos entre triángulos, a 60°, 180° y 300°.

/** Fevernova: de la punta al centro del triángulo. */
const FEVER_TIP = 0.85;
/** Ancho del borde dorado. */
const FEVER_GOLD = 0.13;

const feverCorners = () => [60, 180, 300].map((a) => polar(FEVER_TIP, a * DEG));

/** Triángulo con las puntas hacia los huecos entre triángulos (60°, 180°, 300°). */
function feverTriangle(ctx: Ctx): void {
  polyline(ctx, feverCorners(), true);
}

/**
 * Mordiscos redondos: uno por lado, junto a la punta a la que llega en sentido antihorario,
 * que convierte cada punta en una garra curva (en la foto: garras a la izquierda, arriba a la
 * derecha y abajo a la derecha, con el mordisco justo encima de la de la izquierda).
 */
function feverBites(): { center: [number, number]; radius: number }[] {
  const corners = feverCorners();
  return corners.map((p0, k) => {
    const p1 = corners[(k + 1) % 3];
    const length = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
    const s = [(p1[0] - p0[0]) / length, (p1[1] - p0[1]) / length];
    const n = [s[1], -s[0]]; // hacia fuera (recorrido antihorario)
    const along = length - 0.25;
    const out = 0.035;
    return {
      center: [p0[0] + s[0] * along + n[0] * out, p0[1] + s[1] * along + n[1] * out],
      radius: 0.23,
    };
  });
}

/**
 * Fevernova: triángulo con garras de interior verde, borde dorado ancho con un filete verde por
 * fuera y llamas rojas que salen del centro y cruzan el dorado hacia cada garra.
 */
const fevernova: Motif = (ctx, [gold, red, green, shine, deep]) => {
  const bites = feverBites();
  ctx.save();
  feverTriangle(ctx);
  ctx.clip();
  ctx.beginPath();
  ctx.rect(-2, -2, 4, 4);
  for (const bite of bites) {
    ctx.moveTo(bite.center[0] + bite.radius, bite.center[1]);
    ctx.arc(bite.center[0], bite.center[1], bite.radius, 0, Math.PI * 2);
  }
  ctx.clip('evenodd');

  const interior = ctx.createRadialGradient(0, 0, 0.02, 0, 0, FEVER_TIP * 0.7);
  interior.addColorStop(0, '#4f9a62');
  interior.addColorStop(1, green);
  ctx.fillStyle = interior;
  ctx.fillRect(-1, -1, 2, 2);

  // Bordes (por dentro del triángulo y alrededor de los mordiscos): dorado y, por fuera, verde.
  const edges = (width: number, color: string | CanvasGradient) => {
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    feverTriangle(ctx);
    ctx.stroke();
    for (const bite of bites) {
      ctx.beginPath();
      ctx.arc(bite.center[0], bite.center[1], bite.radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
  const metal = ctx.createLinearGradient(-FEVER_TIP, FEVER_TIP, FEVER_TIP, -FEVER_TIP);
  metal.addColorStop(0, '#a8842f');
  metal.addColorStop(0.45, gold);
  metal.addColorStop(0.55, shine);
  metal.addColorStop(0.7, gold);
  metal.addColorStop(1, '#957329');
  edges(2 * FEVER_GOLD + 0.03, metal);
  edges(0.03, green);

  // Llamas: pinceladas que salen del centro y se curvan hacia cada garra (giro horario).
  const rand = random(2002);
  const palette = [red, red, deep, '#e0412f'];
  rotated(ctx, 3, () => {
    const tip = 60;
    for (let i = 0; i < 16; i++) {
      const j = () => (rand() - 0.5) * 0.07;
      const from = polar(0.08 + rand() * 0.12, (tip + 115 + (rand() - 0.5) * 50) * DEG);
      const control = polar(0.4 + j(), (tip + 40 + (rand() - 0.5) * 18) * DEG);
      const to = polar(0.6 + rand() * 0.22, (tip + (rand() - 0.5) * 16) * DEG);
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.globalAlpha = 0.55 + rand() * 0.4;
      taperedStroke(
        ctx,
        [from[0] + j(), from[1] + j()],
        control,
        to,
        0.012 + rand() * 0.04,
        0.2 + rand() * 0.4,
      );
    }
    ctx.globalAlpha = 1;
  });
  ctx.restore();
};

/**
 * Jabulani: anillo triangular de esquinas redondeadas que rodea un gran hueco blanco; la banda,
 * oscura, va rayada en diagonal con los colores de las 11 lenguas y lleva un filete amarillo
 * por fuera y uno negro por dentro.
 */
const JABULANI = { tip: 0.9, side: 0.62, innerTip: 0.6, innerSide: 0.38 };

function roundedTrianglePath(ctx: Ctx, tip: number, side: number, ccw = false): void {
  // Lados abombados: el medio del lado queda a `side` del centro.
  const control = 2 * side - tip / 2;
  const order = ccw ? [0, 2, 1] : [0, 1, 2];
  ctx.moveTo(...polar(tip, order[0] * 120 * DEG));
  for (let i = 0; i < 3; i++) {
    const a = order[i] * 120 * DEG;
    const b = order[(i + 1) % 3] * 120 * DEG;
    let mid = (a + b) / 2;
    if (Math.abs(b - a) > Math.PI) mid += Math.PI;
    ctx.quadraticCurveTo(...polar(control, mid), ...polar(tip, b));
  }
  ctx.closePath();
}

const jabulani: Motif = (ctx, [ink, gold, ...stripes]) => {
  const outer = () => {
    ctx.beginPath();
    roundedTrianglePath(ctx, JABULANI.tip, JABULANI.side);
  };
  const inner = () => {
    ctx.beginPath();
    roundedTrianglePath(ctx, JABULANI.innerTip, JABULANI.innerSide);
  };
  const ring = () => {
    ctx.beginPath();
    roundedTrianglePath(ctx, JABULANI.tip, JABULANI.side);
    roundedTrianglePath(ctx, JABULANI.innerTip, JABULANI.innerSide, true);
  };
  // Banda oscura con rayado diagonal de colores, en tramos de color que cambian a lo largo.
  ctx.fillStyle = ink;
  ring();
  ctx.fill('evenodd');
  ctx.save();
  ring();
  ctx.clip('evenodd');
  ctx.lineCap = 'butt';
  const step = 0.011;
  let i = 0;
  for (let d = -1.4; d < 1.4; d += step, i++) {
    const tone = stripes[Math.floor((i / 9) % stripes.length)];
    ctx.strokeStyle = tone;
    ctx.globalAlpha = 0.42;
    ctx.lineWidth = 0.0042;
    ctx.beginPath();
    ctx.moveTo(d - 1.4, -1.4);
    ctx.lineTo(d + 1.4, 1.4);
    ctx.stroke();
  }
  // Contrarrayado fino que forma la espiga.
  ctx.globalAlpha = 0.35;
  for (let d = -1.4; d < 1.4; d += step * 2, i++) {
    ctx.strokeStyle = stripes[(i + 3) % stripes.length];
    ctx.lineWidth = 0.004;
    ctx.beginPath();
    ctx.moveTo(d - 1.4, 1.4);
    ctx.lineTo(d + 1.4, -1.4);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // Filetes: amarillo por fuera y negro por dentro.
  outer();
  ctx.lineWidth = 0.03;
  ctx.strokeStyle = gold;
  ctx.stroke();
  inner();
  ctx.lineWidth = 0.014;
  ctx.strokeStyle = ink;
  ctx.stroke();
};

// ---------------------------------------------------------------------------
// Telstar 18: mosaico pixelado en cada cara
// ---------------------------------------------------------------------------

/** Rectángulo de píxeles negros y grises a lo largo del eje x, que se deshace hacia los bordes. */
const telstar18: Motif = (ctx, tones) => {
  const rand = random(2018);
  const cell = 0.044;
  const halfU = 0.42;
  const halfV = 0.23;
  for (let i = -11; i < 11; i++) {
    for (let j = -7; j < 7; j++) {
      const u = (i + 0.5) * cell;
      const v = (j + 0.5) * cell;
      const edge = Math.max(Math.abs(u) / halfU, Math.abs(v) / halfV);
      // Bloque macizo con el borde deshecho en píxeles sueltos.
      if (edge > 1.12 || (edge > 0.78 && rand() < (edge - 0.78) * 2.4)) continue;
      // Negro en el centro; grises hacia los bordes y, sobre todo, hacia un extremo.
      const t = edge * 0.55 + (rand() - 0.5) * 0.5 + (u / halfU) * 0.18 - (v / halfV) * 0.08;
      const index = t < 0.3 ? 0 : t < 0.48 ? 1 : t < 0.64 ? 2 : t < 0.8 ? 3 : 4;
      ctx.fillStyle = tones[Math.min(index, tones.length - 1)];
      ctx.fillRect(u - cell / 2 - 0.0005, v - cell / 2 - 0.0005, cell + 0.001, cell + 0.001);
    }
  }
};

// ---------------------------------------------------------------------------
// Tabla de motivos
// ---------------------------------------------------------------------------

const MOTIFS: Record<MotifName, Motif> = {
  tango,
  azteca,
  etrusco,
  questra,
  tricolore,
  fevernova,
  jabulani,
  telstar18,
};
