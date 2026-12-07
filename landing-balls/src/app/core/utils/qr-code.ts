/**
 * Codificador de códigos QR (modo byte, versiones 1 a 6, corrección de errores M o Q) sin
 * dependencias. Basta para las direcciones de la ficha del dueño
 * (`https://futgallery.com.co/detail/mundial-2014/info`, 50 caracteres → versión 5 con nivel Q).
 * El nivel Q recupera hasta un 25 % del código: permite poner un logo en el centro.
 *
 * Sigue la norma ISO/IEC 18004: patrones de función, Reed-Solomon sobre GF(256),
 * colocación en zigzag, elección de la máscara con menor penalización e información de formato.
 */

/** Nivel de corrección de errores: M recupera ~15 %, Q ~25 %. */
export type QrLevel = 'M' | 'Q';

interface VersionInfo {
  /** Codewords de corrección por bloque. */
  ecPerBlock: number;
  /** Codewords de datos de cada bloque (pueden diferir en uno). */
  blocks: number[];
  /** Centros de los patrones de alineación. */
  align: number[];
}

const ALIGN: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
};

const repeat = (count: number, length: number) => Array<number>(count).fill(length);

/** Tablas de la norma (versiones 1 a 6) para cada nivel. */
const VERSIONS: Record<QrLevel, Record<number, Omit<VersionInfo, 'align'>>> = {
  M: {
    1: { ecPerBlock: 10, blocks: [16] },
    2: { ecPerBlock: 16, blocks: [28] },
    3: { ecPerBlock: 26, blocks: [44] },
    4: { ecPerBlock: 18, blocks: repeat(2, 32) },
    5: { ecPerBlock: 24, blocks: repeat(2, 43) },
    6: { ecPerBlock: 16, blocks: repeat(4, 27) },
  },
  Q: {
    1: { ecPerBlock: 13, blocks: [13] },
    2: { ecPerBlock: 22, blocks: [22] },
    3: { ecPerBlock: 18, blocks: repeat(2, 17) },
    4: { ecPerBlock: 26, blocks: repeat(2, 24) },
    5: { ecPerBlock: 18, blocks: [...repeat(2, 15), ...repeat(2, 16)] },
    6: { ecPerBlock: 24, blocks: repeat(4, 19) },
  },
};

/** Bits de cada nivel en la información de formato. */
const LEVEL_BITS: Record<QrLevel, number> = { M: 0b00, Q: 0b11 };

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Matriz del código: `true` = módulo oscuro. Filas de arriba abajo. */
export type QrMatrix = boolean[][];

export function encodeQr(text: string, level: QrLevel = 'M'): QrMatrix {
  const bytes = [...new TextEncoder().encode(text)];
  const table = VERSIONS[level];
  // Modo (4 bits) + longitud (8 bits) + datos.
  const version = Object.keys(table)
    .map(Number)
    .find((v) => 4 + 8 + bytes.length * 8 <= sum(table[v].blocks) * 8);
  if (!version) throw new Error(`Texto demasiado largo para el QR (${bytes.length} bytes).`);
  const info: VersionInfo = { ...table[version], align: ALIGN[version] };
  const size = version * 4 + 17;

  const codewords = addErrorCorrection(dataCodewords(bytes, info), info);
  const modules: QrMatrix = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const set = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark;
    reserved[y][x] = true;
  };

  drawFunctionPatterns(size, info, set);
  drawFormatBits(size, level, 0, set); // reserva el área; se reescribe con la máscara elegida
  drawCodewords(codewords, modules, reserved);

  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask, modules, reserved);
    drawFormatBits(size, level, mask, set);
    const score = penalty(modules);
    if (score < bestScore) {
      best = mask;
      bestScore = score;
    }
    applyMask(mask, modules, reserved); // XOR: deshace la máscara
  }
  applyMask(best, modules, reserved);
  drawFormatBits(size, level, best, set);
  return modules;
}

// ---------------------------------------------------------------------------
// Datos y corrección de errores
// ---------------------------------------------------------------------------

function dataCodewords(bytes: number[], info: VersionInfo): number[] {
  const capacity = sum(info.blocks);
  const bits: number[] = [];
  const push = (value: number, length: number) => {
    for (let i = length - 1; i >= 0; i--) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4); // modo byte
  push(bytes.length, 8);
  bytes.forEach((b) => push(b, 8));
  push(0, Math.min(4, capacity * 8 - bits.length)); // terminador
  while (bits.length % 8) bits.push(0);
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    out.push(bits.slice(i, i + 8).reduce((acc, bit) => (acc << 1) | bit, 0));
  }
  for (let pad = 0xec; out.length < capacity; pad ^= 0xec ^ 0x11) out.push(pad);
  return out;
}

function addErrorCorrection(data: number[], info: VersionInfo): number[] {
  const divisor = rsDivisor(info.ecPerBlock);
  const blocks: number[][] = [];
  const ecc: number[][] = [];
  let offset = 0;
  for (const length of info.blocks) {
    const block = data.slice(offset, offset + length);
    offset += length;
    blocks.push(block);
    ecc.push(rsRemainder(block, divisor));
  }
  // Intercalado: primero los datos y luego la corrección, codeword por codeword
  // (los bloques más largos aportan su último codeword al final de los datos).
  const out: number[] = [];
  const longest = Math.max(...info.blocks);
  for (let i = 0; i < longest; i++) {
    blocks.forEach((block) => {
      if (i < block.length) out.push(block[i]);
    });
  }
  for (let i = 0; i < info.ecPerBlock; i++) ecc.forEach((block) => out.push(block[i]));
  return out;
}

/** Producto en GF(2^8) con el polinomio x^8 + x^4 + x^3 + x^2 + 1 (0x11D). */
function gfMultiply(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xff;
}

function rsDivisor(degree: number): number[] {
  const result = Array(degree).fill(0);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < degree) result[j] ^= result[j + 1];
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ (result.shift() as number);
    result.push(0);
    divisor.forEach((coef, i) => (result[i] ^= gfMultiply(coef, factor)));
  }
  return result;
}

// ---------------------------------------------------------------------------
// Matriz
// ---------------------------------------------------------------------------

type Setter = (x: number, y: number, dark: boolean) => void;

function drawFunctionPatterns(size: number, info: VersionInfo, set: Setter): void {
  for (let i = 0; i < size; i++) {
    set(6, i, i % 2 === 0);
    set(i, 6, i % 2 === 0);
  }
  for (const [cx, cy] of [
    [3, 3],
    [size - 4, 3],
    [3, size - 4],
  ]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const x = cx + dx;
        const y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        set(x, y, dist !== 2 && dist !== 4);
      }
    }
  }
  const align = info.align;
  const last = align.length - 1;
  align.forEach((ax, i) =>
    align.forEach((ay, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }),
  );
}

/** Información de formato (nivel + máscara) con BCH(15,5), en sus dos copias. */
export function formatBits(mask: number, level: QrLevel = 'M'): number {
  const data = (LEVEL_BITS[level] << 3) | mask;
  let rem = data;
  for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  return ((data << 10) | rem) ^ 0x5412;
}

function drawFormatBits(size: number, level: QrLevel, mask: number, set: Setter): void {
  const bits = formatBits(mask, level);
  const bit = (i: number) => ((bits >>> i) & 1) === 1;
  for (let i = 0; i <= 5; i++) set(8, i, bit(i));
  set(8, 7, bit(6));
  set(8, 8, bit(7));
  set(7, 8, bit(8));
  for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
  for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
  for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
  set(8, size - 8, true); // módulo oscuro fijo
}

function drawCodewords(codewords: number[], modules: QrMatrix, reserved: boolean[][]): void {
  const size = modules.length;
  const total = codewords.length * 8;
  let i = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!reserved[y][x] && i < total) {
          modules[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
          i++;
        }
      }
    }
  }
}

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_, y) => y % 2 === 0,
  (x) => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

function applyMask(mask: number, modules: QrMatrix, reserved: boolean[][]): void {
  const test = MASKS[mask];
  modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (!reserved[y][x] && test(x, y)) row[x] = !dark;
    }),
  );
}

/** Penalización de la norma (reglas 1, 2, 3 y 4): menor es mejor. */
function penalty(modules: QrMatrix): number {
  const size = modules.length;
  let score = 0;
  const lines = [...modules, ...modules.map((_, x) => modules.map((row) => row[x]))];
  const finderLike = [
    [true, false, true, true, true, false, true, false, false, false, false],
    [false, false, false, false, true, false, true, true, true, false, true],
  ];
  for (const line of lines) {
    let run = 1;
    for (let i = 1; i <= size; i++) {
      if (i < size && line[i] === line[i - 1]) run++;
      else {
        if (run >= 5) score += 3 + (run - 5);
        run = 1;
      }
    }
    for (let i = 0; i + 11 <= size; i++) {
      if (finderLike.some((p) => p.every((v, k) => line[i + k] === v))) score += 40;
    }
  }
  for (let y = 0; y < size - 1; y++) {
    for (let x = 0; x < size - 1; x++) {
      const c = modules[y][x];
      if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
        score += 3;
      }
    }
  }
  const dark = modules.flat().filter(Boolean).length;
  const ratio = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(ratio - 50) / 5) * 10;
  return score;
}
