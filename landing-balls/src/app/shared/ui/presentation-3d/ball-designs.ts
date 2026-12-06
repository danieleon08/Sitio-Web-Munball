import { Ball } from '../../../core/models/ball.model';

/**
 * Diseño de cada balón: cómo se cortan los paneles, cómo se decoran, qué acabado tienen y
 * qué textos llevan impresos. Es la única fuente del aspecto de los balones: de aquí salen
 * el modelo 3D y las imágenes de catálogo (`npm run balls`).
 *
 * Basado en los balones originales (ver la lámina de referencia de los balones de los Mundiales).
 * No se reproducen logotipos de marcas (trébol, tres franjas ni el nombre del fabricante).
 *
 * Unidades angulares en radianes sobre una esfera de radio 1.
 */

/** Distribución de los paneles. */
export type BallLayout =
  /**
   * Balones de cuero: cada cara de un cubo inscrito se divide en `perFace` gajos,
   * alternando la dirección entre caras vecinas (como un balón de voleibol).
   */
  | {
      kind: 'strips';
      perFace: number;
      /** Amplitud del zigzag de las costuras internas (0 = rectas). */
      zigzag?: number;
      /** Dientes del zigzag por cara. */
      zigFreq?: number;
      /** Curvatura de las costuras internas: ensancha el gajo central. */
      bow?: number;
    }
  /**
   * +Teamgeist: 6 hélices en forma de reloj de arena (una por cara del cubo, alargadas hacia
   * caras vecinas distintas para que encajen) y 8 turbinas en los huecos.
   */
  | { kind: 'propellers' }
  /** Paneles como celdas de Voronoi esféricas alrededor de puntos semilla. */
  | {
      kind: 'cells';
      seeds: SeedSet;
      /** Curva en S de las costuras (efecto hélice). 0 = costuras rectas. */
      twist?: number;
    };

export type SeedSet =
  /** 12 pentágonos + 20 hexágonos (Telstar, Tango y derivados, Fevernova). */
  | 'truncated-icosahedron'
  /** 6 paneles (Brazuca, Telstar 18). */
  | 'cube-faces'
  /** 6 hélices + 8 turbinas (+Teamgeist). */
  | 'octa-cube'
  /** 8 paneles (Jabulani). */
  | 'cube-vertices'
  /** 8 triángulos + 12 paneles largos (Al Rihla). */
  | 'cube-vertices-edges'
  /** 4 paneles (Trionda). */
  | 'tetrahedron';

export type BallDecor =
  | 'leather'
  | 'telstar'
  | 'tango'
  | 'azteca'
  | 'etrusco'
  | 'questra'
  | 'tricolore'
  | 'fevernova'
  | 'teamgeist'
  | 'jabulani'
  | 'brazuca'
  | 'telstar18'
  | 'alrihla'
  | 'trionda'
  /** Balón de recuerdo tricolor (obsequio de la caja de colección). */
  | 'souvenir';

/** Paneles (o puntos de simetría) que se usan para orientar el balón. */
export type PanelKind =
  'pentagon' | 'hexagon' | 'tetra' | 'anti-tetra' | 'cube-face' | 'cube-vertex' | 'icosa-vertex';

/**
 * Qué panel queda de frente y cuál de sus vecinos queda arriba; `roll` gira después
 * el balón alrededor del eje de la vista (radianes, antihorario).
 */
export interface BallOrient {
  front: PanelKind;
  up: PanelKind;
  roll?: number;
}

/** Sitios donde se estampa un motivo. */
export type StampSite =
  /** Los 20 hexágonos (eje x hacia el pentágono vecino más alto). */
  | 'hexagons'
  /** Los 4 vértices de un tetraedro (eje x hacia otro vértice). */
  | 'tetra'
  /** Las 6 caras de un cubo (eje x a lo largo del panel: x→z, y→x, z→y). */
  | 'cube-faces'
  /**
   * Los 12 vértices de un icosaedro, donde el Telstar de 1970 tenía sus pentágonos negros
   * (eje x hacia el vecino más cercano a la cámara: los de alrededor apuntan al del frente).
   */
  | 'icosahedron';

/** Motivos dibujados en `motifs.ts`. */
export type MotifName =
  'azteca' | 'etrusco' | 'questra' | 'tricolore' | 'fevernova' | 'jabulani' | 'telstar18';

/** Motivo dibujado una vez y estampado en varios puntos simétricos del balón. */
export interface BallStamp {
  on: StampSite;
  motif: MotifName;
  /** Medio ancho angular del motivo, en radianes. */
  size: number;
}

export interface BallFinish {
  /** Rugosidad base (0 = espejo, 1 = mate). */
  roughness: number;
  /** Laca transparente encima del material. */
  clearcoat: number;
  /** Abombado de cada panel, en fracción del radio. */
  pillow: number;
  /** Distancia desde la costura en la que el panel alcanza su altura máxima. */
  pillowWidth: number;
  /** Profundidad de la costura. */
  groove: number;
  /** Ancho de la costura. */
  grooveWidth: number;
  /** Relieve del grano del cuero o del material sintético. */
  grain: number;
}

/** Tipografías disponibles para los textos impresos. */
export type DecalFont =
  | 'heavy'
  | 'condensed'
  | 'serif'
  | 'book'
  | 'roman'
  | 'etruscan'
  | 'italic'
  | 'script'
  | 'pixel'
  | 'rounded';

/** Texto o sello impreso en el balón. */
export interface BallDecal {
  /**
   * - `text`: una o varias líneas (separadas por `\n`).
   * - `crack`, `zamora`, `privilegiado`: sellos del Crack (1962).
   * - `signatures`: firmas a mano (balones firmados por los jugadores).
   */
  kind: 'text' | 'crack' | 'zamora' | 'privilegiado' | 'signatures';
  text?: string;
  font?: DecalFont;
  /** Tamaño de las líneas siguientes respecto a la primera. */
  sub?: number;
  /** Letras huecas: relleno `fill` con contorno `color`. */
  outline?: boolean;
  fill?: string;
  /** Dónde va: dirección libre, o el panel más cercano a esa dirección. */
  dir: readonly [number, number, number];
  snap?: 'hexagon' | 'pentagon' | 'tetra';
  /** Giro del texto sobre el balón, en radianes. */
  tilt?: number;
  /** Medio ancho angular del texto. */
  width: number;
  color: string;
}

export interface BallDesign {
  layout: BallLayout;
  decor: BallDecor;
  /** Qué panel queda de frente y cuál arriba (así los textos caen donde en el original). */
  orient?: BallOrient;
  /** Motivos estampados (tríadas, triángulos, mosaicos…). */
  stamps?: BallStamp[];
  /** Color base de la esfera. */
  base: string;
  /** Color de las costuras. */
  seam: string;
  /** Colores del motivo, en orden de uso. */
  colors: string[];
  finish: BallFinish;
  /** Desgaste del cuero: pátina, manchas y centros más claros (0 a 1). */
  wear?: number;
  /** Cordón: escalera (barras) o cruzado, en la costura del frente o de arriba. */
  laces?: { style: 'ladder' | 'cross'; face: 'front' | 'top' };
  valve?: boolean;
  /** Giro del balón para mostrar su mejor cara: [x, y] en radianes. */
  view?: readonly [number, number];
  decals: BallDecal[];
}

const LEATHER: BallFinish = {
  roughness: 0.64,
  clearcoat: 0.12,
  pillow: 0.026,
  pillowWidth: 0.24,
  groove: 0.01,
  grooveWidth: 0.018,
  grain: 0.0013,
};

const STITCHED: BallFinish = {
  roughness: 0.42,
  clearcoat: 0.45,
  pillow: 0.009,
  pillowWidth: 0.14,
  groove: 0.006,
  grooveWidth: 0.011,
  grain: 0.0005,
};

const BONDED: BallFinish = {
  roughness: 0.36,
  clearcoat: 0.6,
  pillow: 0.003,
  pillowWidth: 0.1,
  groove: 0.004,
  grooveWidth: 0.008,
  grain: 0.0004,
};

const TI = { kind: 'cells', seeds: 'truncated-icosahedron' } as const;

/** Textos de los Tango y sus herederos: nombre arriba, leyenda oficial abajo a la izquierda. */
const tangoTexts = (
  name: string,
  legend: string,
  color: string,
  font: DecalFont = 'serif',
): BallDecal[] => [
  {
    kind: 'text',
    text: name,
    font,
    sub: 0.62,
    dir: [0, 0.78, 0.62],
    snap: 'pentagon',
    width: 0.24,
    color,
  },
  {
    kind: 'text',
    text: legend,
    font: 'serif',
    dir: [-0.62, -0.5, 0.6],
    snap: 'pentagon',
    width: 0.2,
    tilt: 0.25,
    color,
  },
];

/**
 * Herederos del Tango (1986–1998), como en la foto del original: el nombre en un pentágono
 * de frente (algo alto), otro pentágono arriba y la leyenda en el pentágono de abajo a la izquierda.
 */
const TANGO_HEIRS: BallOrient = { front: 'pentagon', up: 'pentagon' };
const TANGO_VIEW = [-0.33, 0] as const;
const LOWER_LEFT = [-0.526, -0.724, 0.447] as const;
/** Medio ancho de las tríadas estampadas en cada hexágono. */
const TRIAD_SIZE = 0.4;

const DESIGNS: Record<string, BallDesign> = {
  // Cuero oliva muy gastado, 12 gajos y un cordón cruzado grande en la parte de arriba.
  'uruguay-1930-tiento-t-model': {
    layout: { kind: 'strips', perFace: 2, bow: 0.06 },
    decor: 'leather',
    base: '#6d5b3c',
    seam: '#2a2113',
    colors: ['#8f7a52'],
    finish: { ...LEATHER, pillow: 0.03 },
    wear: 0.85,
    laces: { style: 'cross', face: 'front' },
    view: [-0.5, 0],
    decals: [],
  },
  // Cuero rojizo, cordón en escalera de algodón claro al frente.
  'italia-1934-federale-102': {
    layout: { kind: 'strips', perFace: 2 },
    decor: 'leather',
    base: '#8f5236',
    seam: '#3f1e0f',
    colors: ['#e9d29c'],
    finish: LEATHER,
    wear: 0.55,
    laces: { style: 'ladder', face: 'front' },
    view: [0.08, 0],
    decals: [],
  },
  // Cuero casi negro, muy oscurecido por el uso.
  'francia-1938-allen': {
    layout: { kind: 'strips', perFace: 2, bow: 0.08 },
    decor: 'leather',
    base: '#4b463e',
    seam: '#161412',
    colors: ['#6b6153'],
    finish: { ...LEATHER, roughness: 0.72 },
    wear: 0.6,
    laces: { style: 'ladder', face: 'top' },
    view: [-0.1, 0.3],
    decals: [],
  },
  // Dorado claro con el centro de los gajos gastado y "Superball" en relieve.
  'brasil-1950-duplo-t': {
    layout: { kind: 'strips', perFace: 2 },
    decor: 'leather',
    base: '#bf9050',
    seam: '#5a3b18',
    colors: ['#e2c08a'],
    finish: LEATHER,
    wear: 0.75,
    valve: true,
    view: [0.15, 0],
    decals: [
      {
        kind: 'text',
        text: 'Superball',
        font: 'script',
        dir: [0, 0.55, 1],
        width: 0.3,
        color: '#8c6532',
      },
    ],
  },
  // Ámbar, firmado por los campeones.
  'suiza-1954-swiss-world-champion': {
    layout: { kind: 'strips', perFace: 3, bow: 0.1 },
    decor: 'leather',
    base: '#c48b2e',
    seam: '#6a4413',
    colors: ['#ecd39a'],
    finish: LEATHER,
    wear: 0.55,
    view: [0.1, 0],
    decals: [
      { kind: 'signatures', dir: [0, 0.1, 1], width: 0.62, color: '#3b2610' },
      { kind: 'signatures', dir: [0.9, 0.2, -0.3], width: 0.62, color: '#3b2610' },
    ],
  },
  // Tostado claro, 24 gajos rectos.
  'suecia-1958-top-star': {
    layout: { kind: 'strips', perFace: 4 },
    decor: 'leather',
    base: '#d3a564',
    seam: '#7a5222',
    colors: ['#f1d29f'],
    finish: LEATHER,
    wear: 0.6,
    view: [0.05, 0],
    decals: [],
  },
  // Fiel a las fotos de la réplica: cuero mostaza, gajos abombados, "FABRICANTE ZAMORA",
  // "CRACK" y el sello "PRIVILEGIADO · MODELO Nº 607 · INDUSTRIAL" del original.
  'chile-1962-crack': {
    layout: { kind: 'strips', perFace: 3, bow: 0.17 },
    decor: 'leather',
    base: '#b98518',
    seam: '#4f3406',
    colors: ['#f0c75a'],
    finish: {
      ...LEATHER,
      roughness: 0.5,
      clearcoat: 0.32,
      pillow: 0.034,
      pillowWidth: 0.26,
      groove: 0.013,
      grooveWidth: 0.021,
    },
    wear: 0.3,
    view: [0.12, 0],
    decals: [
      { kind: 'crack', dir: [0, -0.06, 1], width: 0.56, color: '#1a1205' },
      { kind: 'zamora', dir: [0, 0.62, 1], width: 0.44, color: '#1a1205' },
      { kind: 'privilegiado', dir: [0, -0.72, 1], width: 0.34, color: '#2a1d08' },
    ],
  },
  // Rojo anaranjado brillante, 25 gajos.
  'inglaterra-1966-challenge-4-star': {
    layout: { kind: 'strips', perFace: 4 },
    decor: 'leather',
    base: '#bb4a28',
    seam: '#5a1d0d',
    colors: ['#f08a5a'],
    finish: { ...LEATHER, roughness: 0.38, clearcoat: 0.55, grain: 0.0008 },
    wear: 0.25,
    view: [0.05, 0],
    decals: [],
  },
  // Pentágono negro al frente, "TELSTAR" hueco arriba y la leyenda oficial a los lados.
  'mexico-1970-telstar': {
    layout: TI,
    decor: 'telstar',
    orient: { front: 'pentagon', up: 'hexagon' },
    base: '#f3f2ec',
    seam: '#8d8b84',
    colors: ['#141414'],
    finish: STITCHED,
    view: [0.18, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR',
        font: 'heavy',
        outline: true,
        fill: '#ffffff',
        dir: [0, 0.8, 0.6],
        snap: 'hexagon',
        width: 0.27,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nWORLDCUP\nMEXICO\n1970',
        font: 'condensed',
        dir: [-0.7, 0.4, 0.6],
        snap: 'hexagon',
        width: 0.15,
        tilt: 0.35,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nWORLDCUP\nMEXICO\n1970',
        font: 'condensed',
        dir: [0.7, 0.4, 0.6],
        snap: 'hexagon',
        width: 0.15,
        tilt: -0.35,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'DURLAST',
        font: 'heavy',
        dir: [0, 0, 1],
        snap: 'pentagon',
        width: 0.2,
        color: '#4a3f2a',
      },
    ],
  },
  'alemania-1974-telstar-durlast': {
    layout: TI,
    decor: 'telstar',
    orient: { front: 'pentagon', up: 'hexagon' },
    base: '#f7f6f1',
    seam: '#8d8b84',
    colors: ['#161616'],
    finish: STITCHED,
    view: [0.18, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR\ndurlast',
        font: 'heavy',
        sub: 0.55,
        outline: true,
        fill: '#ffffff',
        dir: [0, 0.8, 0.6],
        snap: 'hexagon',
        width: 0.25,
        color: '#161616',
      },
      {
        kind: 'text',
        text: 'official\nworld cup\n1974',
        font: 'italic',
        dir: [-0.7, 0.4, 0.6],
        snap: 'hexagon',
        width: 0.17,
        tilt: 0.3,
        color: '#161616',
      },
      {
        kind: 'text',
        text: 'official\nworld cup\n1974',
        font: 'italic',
        dir: [0.7, 0.4, 0.6],
        snap: 'hexagon',
        width: 0.17,
        tilt: -0.3,
        color: '#161616',
      },
    ],
  },
  'argentina-1978-tango': {
    layout: TI,
    decor: 'tango',
    orient: { front: 'hexagon', up: 'pentagon' },
    base: '#f8f7f2',
    seam: '#a3a29c',
    colors: ['#141414'],
    finish: STITCHED,
    view: [0.1, 0],
    decals: [
      ...tangoTexts('Tango\nRosario', 'Official\nWorld Cup\n1978', '#141414'),
      {
        kind: 'text',
        text: 'Durlast',
        font: 'serif',
        dir: [0.65, -0.4, 0.6],
        snap: 'pentagon',
        width: 0.15,
        tilt: -0.25,
        color: '#141414',
      },
    ],
  },
  'espana-1982-tango-espana': {
    layout: TI,
    decor: 'tango',
    orient: { front: 'hexagon', up: 'pentagon' },
    base: '#fafaf6',
    seam: '#a3a29c',
    colors: ['#1a1a2a'],
    finish: STITCHED,
    view: [0.1, 0],
    decals: tangoTexts('Tango\nEspaña', 'Official\nWorld Cup Ball\n1982', '#1a1a2a'),
  },
  // Tríadas negras con grecas escalonadas y pirámides blancas; "azteca" en el pentágono del frente.
  'mexico-1986-azteca': {
    layout: TI,
    decor: 'azteca',
    orient: TANGO_HEIRS,
    stamps: [{ on: 'hexagons', motif: 'azteca', size: TRIAD_SIZE }],
    base: '#f7f7f3',
    seam: '#a9a8a2',
    colors: ['#151515', '#f7f7f3'],
    finish: STITCHED,
    view: TANGO_VIEW,
    decals: [
      {
        kind: 'text',
        text: 'azteca',
        font: 'heavy',
        dir: [0, 0.08, 1],
        width: 0.235,
        color: '#1f1f1f',
      },
      {
        kind: 'text',
        text: 'Mexico',
        font: 'book',
        dir: [0, -0.075, 1],
        width: 0.105,
        color: '#2a2a2a',
      },
      {
        kind: 'text',
        text: 'Official\nWorld Cup Ball\n1986\n---\nBallon Officiel\nCoupe du Monde\n1986',
        font: 'serif',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.2,
        color: '#262626',
      },
    ],
  },
  // Tríadas negras con friso gris y una cabeza de león etrusca en cada una.
  'italia-1990-etrusco-unico': {
    layout: TI,
    decor: 'etrusco',
    orient: TANGO_HEIRS,
    stamps: [{ on: 'hexagons', motif: 'etrusco', size: TRIAD_SIZE }],
    base: '#f8f8f5',
    seam: '#a9a8a2',
    colors: ['#151619', '#f8f8f5', '#c9c9c6'],
    finish: STITCHED,
    view: TANGO_VIEW,
    decals: [
      {
        kind: 'text',
        text: 'ETRVSCO',
        font: 'serif',
        dir: [0, 0.095, 1],
        width: 0.16,
        color: '#16171a',
      },
      {
        kind: 'text',
        text: 'UNICO',
        font: 'roman',
        dir: [0, -0.045, 1],
        width: 0.21,
        color: '#16171a',
      },
      {
        kind: 'text',
        text: 'Official Ball\nWorld Cup 1990\n---\nOfficial Ball of the\nEuropean Championship\n1992',
        font: 'serif',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.2,
        color: '#1d1e22',
      },
    ],
  },
  // Tríadas negras con estrellas y planetas, y tres líneas finas que siguen sus bordes.
  'estados-unidos-1994-questra': {
    layout: TI,
    decor: 'questra',
    orient: TANGO_HEIRS,
    stamps: [{ on: 'hexagons', motif: 'questra', size: TRIAD_SIZE }],
    base: '#fbfbf8',
    seam: '#a9a8a2',
    colors: ['#141414', '#fbfbf8', '#8b8b8b'],
    finish: { ...STITCHED, roughness: 0.36, clearcoat: 0.6 },
    view: TANGO_VIEW,
    decals: [
      {
        kind: 'text',
        text: 'questra',
        font: 'italic',
        outline: true,
        fill: '#d6d6d6',
        dir: [0, 0.03, 1],
        width: 0.2,
        color: '#1b1b1b',
      },
      {
        kind: 'text',
        text: 'OFFICIAL MATCH\nBALL OF THE\nWORLD CUP\n1994',
        font: 'condensed',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.2,
        color: '#151515',
      },
    ],
  },
  // Tríadas azul violeta con plumas de gallo y puntas rojas: la bandera francesa.
  'francia-1998-tricolore': {
    layout: TI,
    decor: 'tricolore',
    orient: TANGO_HEIRS,
    stamps: [{ on: 'hexagons', motif: 'tricolore', size: TRIAD_SIZE }],
    base: '#f6f7f6',
    seam: '#a9a8a2',
    colors: ['#3b3a96', '#f6f7f6', '#c8283f', '#a9a6e0'],
    finish: { ...STITCHED, roughness: 0.34, clearcoat: 0.65 },
    view: TANGO_VIEW,
    decals: [
      {
        kind: 'text',
        text: 'Tricolore',
        font: 'italic',
        dir: [0, 0.03, 1],
        width: 0.2,
        color: '#26263a',
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nMATCH BALL\nOF THE\n1998 WORLD CUP\nFRANCE',
        font: 'condensed',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.19,
        color: '#3b3a96',
      },
    ],
  },
  // Cuatro triángulos dorados con garras, interior gris verdoso y una turbina de llamas rojas.
  'corea-japon-2002-fevernova': {
    layout: TI,
    decor: 'fevernova',
    // Un triángulo de frente con las garras a la izquierda, arriba a la derecha y abajo a la derecha.
    orient: { front: 'tetra', up: 'tetra', roll: Math.PI / 6 },
    stamps: [{ on: 'tetra', motif: 'fevernova', size: 0.92 }],
    base: '#efeee6',
    seam: '#b4b1a6',
    colors: ['#c9a54b', '#c4202a', '#4a4a3c', '#ecd389', '#8e1a1f'],
    finish: { ...STITCHED, roughness: 0.3, clearcoat: 0.7 },
    view: [0, -0.12],
    decals: [
      {
        kind: 'text',
        text: 'FEVERNOVA',
        font: 'italic',
        dir: [-0.03, 0.03, 1],
        width: 0.12,
        color: '#f4f1e6',
      },
    ],
  },
  // 6 hélices en reloj de arena con borde negro y filete dorado, y 8 turbinas blancas;
  // de frente, una hélice vertical y los lóbulos de las vecinas a los lados.
  'alemania-2006-teamgeist': {
    layout: { kind: 'propellers' },
    decor: 'teamgeist',
    orient: { front: 'cube-face', up: 'cube-face' },
    base: '#fbfbf9',
    seam: '#b9b9b5',
    colors: ['#151515', '#c9a64a'],
    finish: BONDED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: '+teamgeist',
        font: 'heavy',
        dir: [0.6, -0.5, 0.62],
        width: 0.11,
        tilt: 0.5,
        color: '#151515',
      },
    ],
  },
  // Cuatro anillos triangulares oscuros con rayado de colores (los 11 colores de las 11 lenguas)
  // y filete dorado; de frente, el hueco blanco entre tres de ellos, con el nombre.
  'sudafrica-2010-jabulani': {
    layout: { kind: 'cells', seeds: 'cube-vertices', twist: 0.16 },
    decor: 'jabulani',
    orient: { front: 'anti-tetra', up: 'tetra', roll: Math.PI / 3 },
    stamps: [{ on: 'tetra', motif: 'jabulani', size: 0.98 }],
    base: '#ffffff',
    seam: '#c4c4c0',
    colors: ['#160f12', '#e0a24c', '#7a1a2c', '#3e2556', '#93401c', '#262e60', '#a3284d'],
    finish: BONDED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'JABULANI',
        font: 'rounded',
        dir: [0, 0.23, 1],
        width: 0.12,
        color: '#3c3c3c',
      },
      {
        kind: 'text',
        text: 'OFFICIAL MATCH BALL',
        font: 'condensed',
        dir: [0, 0.135, 1],
        width: 0.14,
        color: '#555555',
      },
    ],
  },
  // 6 paneles en hélice; a cada lado de las costuras, banda azul marino moteada y franjas
  // naranjas, verdes o azules que se afinan hacia las puntas.
  'brasil-2014-brazuca': {
    layout: { kind: 'cells', seeds: 'cube-faces', twist: 0.3 },
    decor: 'brazuca',
    orient: { front: 'cube-face', up: 'cube-face' },
    base: '#ffffff',
    seam: '#b3b3b0',
    colors: [
      '#f26a21',
      '#159a55',
      '#1c69c2',
      '#f9a04e',
      '#43c486',
      '#56b6ee',
      '#141d45',
      '#ffffff',
    ],
    finish: BONDED,
    view: [0.25, 0.35],
    decals: [
      {
        kind: 'text',
        text: 'brazuca',
        font: 'italic',
        dir: [-0.58, -0.32, 0.75],
        width: 0.11,
        tilt: -1.1,
        color: '#e5672a',
      },
    ],
  },
  // Mosaico pixelado negro y gris donde el Telstar de 1970 tenía los pentágonos: de frente,
  // un rectángulo horizontal y, alrededor, los demás apuntando hacia él.
  'rusia-2018-telstar-18': {
    layout: { kind: 'cells', seeds: 'cube-faces', twist: 0.13 },
    decor: 'telstar18',
    orient: { front: 'icosa-vertex', up: 'icosa-vertex', roll: -Math.PI / 2 },
    stamps: [{ on: 'icosahedron', motif: 'telstar18', size: 0.52 }],
    base: '#ffffff',
    seam: '#c4c4c0',
    colors: ['#121212', '#3b3b3b', '#6e6e6e', '#a5a5a5', '#d0d0d0'],
    finish: BONDED,
    view: [-0.1, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR',
        font: 'condensed',
        dir: [-0.26, -0.42, 0.87],
        width: 0.14,
        color: '#b1844e',
      },
      {
        kind: 'text',
        text: 'OFFICIAL MATCH BALL',
        font: 'condensed',
        dir: [-0.26, -0.5, 0.83],
        width: 0.1,
        color: '#b1844e',
      },
    ],
  },
  // 8 triángulos blancos y 12 paneles largos con filas de trazos de colores (de rojo y amarillo
  // a azul) que salen de los lados de los triángulos; de frente, un triángulo con la punta arriba.
  'catar-2022-al-rihla': {
    layout: { kind: 'cells', seeds: 'cube-vertices-edges', twist: 0.05 },
    decor: 'alrihla',
    orient: { front: 'cube-vertex', up: 'cube-face' },
    base: '#ffffff',
    seam: '#b9b9b6',
    colors: [
      '#e23a2e',
      '#f58a22',
      '#f4d41f',
      '#97c93c',
      '#35b2ea',
      '#1c4fc0',
      '#1a2a5e',
      '#ffffff',
    ],
    finish: BONDED,
    view: [-0.06, 0],
    decals: [
      {
        kind: 'text',
        text: 'AL RIHLA',
        font: 'condensed',
        dir: [-0.55, 0.4, 0.73],
        width: 0.075,
        tilt: 0.45,
        color: '#1a2a5e',
      },
      {
        kind: 'text',
        text: 'SPEEDSHELL',
        font: 'condensed',
        dir: [-0.1, -0.5, 0.86],
        width: 0.08,
        color: '#2a2a2a',
      },
    ],
  },
  // 4 paneles con costuras en S; en cada uno, una ola roja, verde o azul (Canadá, México,
  // Estados Unidos) con filete blanco y dorado, que se abre en las puntas en un campo de estrellas.
  'norteamerica-2026-trionda': {
    layout: { kind: 'cells', seeds: 'tetrahedron', twist: 0.2 },
    decor: 'trionda',
    orient: { front: 'anti-tetra', up: 'tetra' },
    base: '#fbfbfa',
    seam: '#b9b9b6',
    colors: [
      '#d3262d',
      '#1d8a43',
      '#2357b5',
      '#ec6a5e',
      '#5cbf73',
      '#76b4ec',
      '#ffffff',
      '#c9a227',
    ],
    finish: BONDED,
    view: [0.1, 0],
    decals: [
      {
        kind: 'text',
        text: 'TRIONDA',
        font: 'heavy',
        dir: [0, -0.62, 0.78],
        width: 0.13,
        color: '#f4f4f0',
      },
    ],
  },
};

/** Diseño de un balón. Si no está en la tabla, se deriva de los datos de su ilustración. */
export function designFor(ball: Ball): BallDesign {
  const known = DESIGNS[ball.slug];
  if (known) return known;
  const { art } = ball;
  switch (art.motif) {
    case 'panels':
      return {
        layout: { kind: 'strips', perFace: Math.max(2, Math.round((art.strips ?? 4) / 2)) },
        decor: 'leather',
        base: art.base,
        seam: art.colors[0] ?? '#4a2a12',
        colors: [art.colors[1] ?? '#e8d3b0'],
        finish: LEATHER,
        wear: 0.4,
        laces: art.laces ? { style: 'ladder', face: 'front' } : undefined,
        decals: [],
      };
    case 'telstar':
    case 'pixel':
      return {
        ...DESIGNS['mexico-1970-telstar'],
        base: art.base,
        colors: [art.colors[0]],
        decals: [],
      };
    case 'tango':
      return {
        ...DESIGNS['argentina-1978-tango'],
        base: art.base,
        colors: [art.colors[0]],
        decals: [],
      };
    case 'propeller':
      return { ...DESIGNS['brasil-2014-brazuca'], base: art.base, colors: art.colors, decals: [] };
    case 'flame':
      return {
        ...DESIGNS['norteamerica-2026-trionda'],
        base: art.base,
        colors: art.colors,
        decals: [],
      };
  }
}

/**
 * Balón de obsequio de la caja de colección, según las fotos del producto: corte clásico de
 * 32 paneles con los colores de Colombia (casquete amarillo, franja azul y base roja), "COLOMBIA"
 * al frente y el año del Mundial atrás. No reproduce escudos ni logotipos de federaciones o de la FIFA.
 */
/** Identificador del balón de obsequio en las texturas horneadas y en `/render/balon/:slug`. */
export const GIFT_BALL_SLUG = 'obsequio';

export const GIFT_BALL_DESIGN: BallDesign = {
  layout: TI,
  decor: 'souvenir',
  orient: { front: 'pentagon', up: 'hexagon' },
  base: '#f5c400',
  seam: '#3b3b3b',
  colors: ['#f5c400', '#1f3f99', '#d1202e'],
  finish: STITCHED,
  view: [0.12, 0],
  decals: [
    {
      kind: 'text',
      text: 'COLOMBIA',
      font: 'heavy',
      dir: [0, -0.06, 1],
      width: 0.46,
      color: '#ffffff',
    },
    {
      kind: 'text',
      text: '2026',
      font: 'heavy',
      dir: [0, -0.06, -1],
      width: 0.3,
      color: '#ffffff',
    },
  ],
};
