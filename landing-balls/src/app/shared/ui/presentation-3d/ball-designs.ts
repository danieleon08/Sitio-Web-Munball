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
      /**
       * Puntas redondeadas: cuánto se mete el extremo de cada gajo en la cara vecina
       * (la "T" de los balones de cuero de 1930 a 1960). 0 = extremos rectos.
       */
      tongue?: number;
      /** Parte en dos el gajo central de cada cara (24 paneles del Top Star de 1958). */
      split?: boolean;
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
  | 'tetrahedron'
  /** 18 paneles: 6 caras y 12 aristas de un cubo (Crack de 1962). */
  | 'cube-faces-edges';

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
  | 'pentagon'
  | 'hexagon'
  | 'tetra'
  | 'anti-tetra'
  | 'cube-face'
  | 'cube-edge'
  | 'cube-vertex'
  | 'icosa-vertex';

/**
 * Qué panel queda de frente y cuál de sus vecinos queda arriba; `roll` gira después
 * el balón alrededor del eje de la vista (radianes, antihorario).
 *
 * Con `at` y `toward` se calca la foto del original: el panel `front` va a la dirección `at`
 * (vista desde la cámara: x a la derecha, y arriba, z hacia la cámara) y, de sus vecinos
 * `up`, el que mejor encaja va hacia `toward`.
 */
export interface BallOrient {
  front: PanelKind;
  up: PanelKind;
  roll?: number;
  at?: readonly [number, number, number];
  toward?: readonly [number, number, number];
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
  'tango' | 'azteca' | 'etrusco' | 'questra' | 'tricolore' | 'fevernova' | 'jabulani' | 'telstar18';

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
  | 'rounded'
  /** Grotesca muy condensada (Impact): letras del Allen de 1938. */
  | 'impact'
  /** Palo seco negrita / normal (Arial). */
  | 'grotesk'
  | 'light';

/** Texto o sello impreso en el balón. */
export interface BallDecal {
  /**
   * - `text`: una o varias líneas (separadas por `\n`).
   * - `crack`, `zamora`, `privilegiado`, `jules-rimet`, `chilena`: sellos del Crack (1962).
   * - `swiss`: escudo "SUISSE" con la cruz (Swiss World Champion, 1954).
   * - `ecas`: sello "E.C.A.S. · Roma" con el atleta (Federale 102, 1934).
   * - `superball`: "Superball" en cursiva con su arco (Duplo T, 1950).
   * - `teamgeist`: emblema circular con "+TEAMGEIST" (2006).
   * - `signatures`: firmas a mano (balones firmados por los jugadores).
   */
  kind:
    | 'text'
    | 'crack'
    | 'zamora'
    | 'privilegiado'
    | 'jules-rimet'
    | 'chilena'
    | 'swiss'
    | 'ecas'
    | 'superball'
    | 'teamgeist'
    | 'signatures';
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
  /**
   * Curvado: el texto sigue el paralelo del balón (como impreso a lo largo de un gajo) en vez
   * de proyectarse plano. Para textos anchos que abarcan medio balón.
   */
  curve?: boolean;
  /** Opacidad de la tinta (0 a 1): tinta gastada en los balones viejos. */
  opacity?: number;
  /** Ancho de trazo de las letras huecas, en fracción del tamaño (por defecto 0,11). */
  stroke?: number;
  /** Espaciado extra entre letras, en fracción del tamaño. */
  tracking?: number;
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
  /**
   * Textura impresa en toda la superficie: `honeycomb`, la malla de hexágonos en relieve de
   * los balones sintéticos de 1998 y 2002.
   */
  pattern?: 'honeycomb';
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

/** Nombre de los Tango: "Tango®" en negrita y el modelo debajo, en el pentágono de arriba a la derecha. */
const tangoName = (model: string, color: string): BallDecal[] => [
  {
    kind: 'text',
    text: 'Tango®',
    font: 'heavy',
    dir: [0.55, 0.36, 0.76],
    width: 0.2,
    color,
  },
  {
    kind: 'text',
    text: model,
    font: 'book',
    dir: [0.56, 0.22, 0.8],
    width: 0.16,
    color,
  },
];

/**
 * Tango y sus herederos (1978–1990), calcados de la foto del original: una tríada de frente, el
 * nombre en el pentágono de arriba a la derecha y la leyenda en el pentágono de abajo.
 */
const TANGO_FRONT: BallOrient = {
  front: 'hexagon',
  up: 'pentagon',
  at: [-0.03, 0.02, 1],
  toward: [0.55, 0.3, 0.78],
};
const NAME_PENTAGON = [0.55, 0.3, 0.78] as const;
const LEGEND_PENTAGON = [-0.04, -0.68, 0.73] as const;
/** Questra y Tricolore: el nombre en el pentágono de arriba y la leyenda abajo a la izquierda. */
const NAME_ON_TOP: BallOrient = {
  front: 'pentagon',
  up: 'pentagon',
  at: [-0.02, 0.46, 0.89],
  toward: [-0.67, -0.54, 0.51],
};
const LOWER_LEFT = [-0.67, -0.54, 0.51] as const;
/** Telstar (1970, 1974): pentágono negro de frente y el hexágono con el nombre arriba. */
const TELSTAR_FRONT: BallOrient = {
  front: 'pentagon',
  up: 'hexagon',
  at: [0.12, -0.06, 0.99],
  toward: [0.08, 0.68, 0.73],
};
const GOLD = '#c39a32';
/** Azteca (1986): encuadre anterior, con el nombre en el pentágono del frente. */
const AZTECA_ORIENT: BallOrient = { front: 'pentagon', up: 'pentagon' };
const AZTECA_VIEW = [-0.33, 0] as const;
const AZTECA_LEGEND = [-0.526, -0.724, 0.447] as const;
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
  // Cuero tostado de 12 gajos con las puntas redondeadas, cordón arriba, "FEDERALE 102" en
  // letras huecas a lo largo del gajo de abajo del frente y el sello E.C.A.S. de Roma.
  'italia-1934-federale-102': {
    layout: { kind: 'strips', perFace: 2, bow: 0.04, tongue: 0.2 },
    decor: 'leather',
    base: '#a96f40',
    seam: '#5a2c14',
    colors: ['#b98a5c'],
    finish: { ...LEATHER, pillow: 0.03 },
    wear: 0.38,
    laces: { style: 'ladder', face: 'top' },
    view: [0.26, 0],
    decals: [
      {
        kind: 'text',
        text: 'FEDERALE 102',
        font: 'light',
        outline: true,
        fill: 'none',
        stroke: 0.055,
        tracking: 0.06,
        curve: true,
        dir: [0, -0.36, 1],
        width: 0.86,
        color: '#2b1a10',
        opacity: 0.9,
      },
      { kind: 'ecas', dir: [0, -0.8, 1], width: 0.52, color: '#24160d', opacity: 0.9 },
    ],
  },
  // Cuero castaño rojizo oscuro, cordón arriba y, a todo lo ancho del frente, "COUPE du MONDE"
  // y "ALLEN OFFICIEL" en letras condensadas oscuras, una en cada gajo.
  'francia-1938-allen': {
    layout: { kind: 'strips', perFace: 2, bow: 0.05, tongue: 0.2 },
    decor: 'leather',
    base: '#5f2d1f',
    seam: '#26110a',
    colors: ['#3b1a10'],
    finish: { ...LEATHER, roughness: 0.55, clearcoat: 0.2 },
    wear: 0.32,
    laces: { style: 'ladder', face: 'top' },
    view: [0.2, 0],
    decals: [
      {
        kind: 'text',
        text: 'COUPE du MONDE',
        font: 'impact',
        curve: true,
        dir: [0, 0.4, 1],
        width: 1.0,
        color: '#221310',
        opacity: 0.82,
      },
      {
        kind: 'text',
        text: 'ALLEN OFFICIEL',
        font: 'impact',
        curve: true,
        dir: [0, -0.42, 1],
        width: 1.0,
        color: '#221310',
        opacity: 0.82,
      },
    ],
  },
  // Cuero tostado claro, sin cordón (válvula): "Superball" en cursiva con su arco, "DUPLO T"
  // y "INDUSTRIA BRASILEIRA" en negro.
  'brasil-1950-duplo-t': {
    layout: { kind: 'strips', perFace: 2, bow: 0.05, tongue: 0.2 },
    decor: 'leather',
    base: '#c19a62',
    seam: '#6a4824',
    colors: ['#dcbb86'],
    finish: LEATHER,
    wear: 0.42,
    valve: true,
    view: [0.18, 0],
    decals: [
      { kind: 'superball', dir: [0, 0.36, 1], width: 0.46, color: '#17110b' },
      {
        kind: 'text',
        text: 'DUPLO T',
        font: 'grotesk',
        tracking: 0.03,
        dir: [0, -0.2, 1],
        width: 0.4,
        color: '#17110b',
      },
      {
        kind: 'text',
        text: 'INDUSTRIA  BRASILEIRA',
        font: 'light',
        tracking: 0.08,
        dir: [0, -0.42, 1],
        width: 0.34,
        color: '#2a1f14',
      },
    ],
  },
  // Cuero amarillo mostaza muy abombado, 18 gajos (3 por cara), "SWISS WORLD", "CHAMPION" y
  // "MATCH-BALL" en los tres gajos del frente, el escudo "SUISSE" arriba y firmas.
  'suiza-1954-swiss-world-champion': {
    layout: { kind: 'strips', perFace: 3, bow: 0.05, tongue: 0.22 },
    decor: 'leather',
    base: '#c4a236',
    seam: '#5b4710',
    colors: ['#e2c45a'],
    finish: { ...LEATHER, roughness: 0.5, clearcoat: 0.25, pillow: 0.04, pillowWidth: 0.2 },
    wear: 0.62,
    view: [0.3, 0],
    decals: [
      {
        kind: 'text',
        text: 'SWISS WORLD',
        font: 'serif',
        curve: true,
        tracking: 0.04,
        dir: [0, 0.6, 1],
        width: 0.62,
        color: '#4a3912',
        opacity: 0.85,
      },
      {
        kind: 'text',
        text: 'CHAMPION',
        font: 'serif',
        curve: true,
        tracking: 0.05,
        dir: [0, 0, 1],
        width: 0.56,
        color: '#4a3912',
        opacity: 0.85,
      },
      {
        kind: 'text',
        text: 'MATCH-BALL',
        font: 'serif',
        curve: true,
        tracking: 0.04,
        dir: [0, -0.62, 1],
        width: 0.48,
        color: '#4a3912',
        opacity: 0.8,
      },
      {
        kind: 'swiss',
        fill: '#c4a236',
        dir: [0, 1, 0.5],
        width: 0.11,
        color: '#4a3912',
        opacity: 0.85,
      },
      { kind: 'signatures', dir: [0.25, 1, 0.3], width: 0.4, color: '#3b2a0c', opacity: 0.6 },
      { kind: 'signatures', dir: [0.95, 0.15, 0.3], width: 0.5, color: '#3b2a0c', opacity: 0.6 },
    ],
  },
  // Cuero blanco de 24 paneles: 3 gajos por cara con el del centro partido en dos.
  'suecia-1958-top-star': {
    layout: { kind: 'strips', perFace: 3, bow: 0.03, tongue: 0.16, split: true },
    decor: 'leather',
    base: '#f0eee7',
    seam: '#9d968a',
    colors: ['#fbfaf6'],
    finish: { ...LEATHER, roughness: 0.55, clearcoat: 0.22, pillow: 0.032 },
    wear: 0.06,
    view: [0.2, 0],
    decals: [],
  },
  // Cuero amarillo anaranjado de 18 paneles (6 caras y 12 aristas): "CRACK" con "MR" en el
  // panel del frente, el dibujo del balón con "CAMPEONATO MUNDIAL DE FUTBOL · COPA JULES RIMET
  // 1962" arriba, el sello "PRIVILEGIADO · MODELO Nº607 · INDUSTRIAL" abajo y "CHILENA" en la cima.
  'chile-1962-crack': {
    layout: { kind: 'cells', seeds: 'cube-faces-edges' },
    decor: 'leather',
    orient: { front: 'cube-face', up: 'cube-edge' },
    base: '#dc9c25',
    seam: '#93540f',
    colors: ['#f4c34c'],
    finish: {
      ...LEATHER,
      roughness: 0.46,
      clearcoat: 0.36,
      pillow: 0.028,
      pillowWidth: 0.2,
      groove: 0.011,
      grooveWidth: 0.016,
    },
    wear: 0.16,
    view: [0.06, 0],
    decals: [
      { kind: 'crack', dir: [0, -0.02, 1], width: 0.56, color: '#1b1307' },
      { kind: 'jules-rimet', dir: [0, 0.74, 0.67], width: 0.48, color: '#1b1307' },
      { kind: 'privilegiado', dir: [0, -0.72, 0.69], width: 0.44, color: '#1b1307' },
      { kind: 'chilena', dir: [0, 1, 0.06], width: 0.17, color: '#1b1307' },
      { kind: 'zamora', dir: [0, -0.05, -1], width: 0.4, color: '#1b1307' },
    ],
  },
  // Cuero naranja brillante, 3 gajos por cara: "25" y "CHALLENGE" con cuatro estrellas, en
  // letras huecas. (No se reproduce el nombre del fabricante del gajo de arriba.)
  'inglaterra-1966-challenge-4-star': {
    layout: { kind: 'strips', perFace: 3, bow: 0.04, tongue: 0.14 },
    decor: 'leather',
    base: '#d9581d',
    seam: '#7a2b0d',
    colors: ['#f08a5a'],
    finish: { ...LEATHER, roughness: 0.38, clearcoat: 0.55, grain: 0.0008, pillow: 0.032 },
    wear: 0.12,
    view: [0.22, 0],
    decals: [
      {
        kind: 'text',
        text: '25',
        font: 'book',
        outline: true,
        fill: 'none',
        stroke: 0.05,
        dir: [0, 0.04, 1],
        width: 0.56,
        color: '#2a0f05',
      },
      {
        kind: 'text',
        text: 'CHALLENGE',
        font: 'book',
        outline: true,
        fill: 'none',
        stroke: 0.06,
        tracking: 0.02,
        curve: true,
        dir: [0, -0.44, 1],
        width: 0.62,
        color: '#2a0f05',
      },
      {
        kind: 'text',
        text: '★★★★',
        font: 'book',
        outline: true,
        fill: 'none',
        stroke: 0.05,
        tracking: 0.15,
        curve: true,
        dir: [0, -0.68, 1],
        width: 0.34,
        color: '#2a0f05',
      },
    ],
  },
  // Pentágono negro de frente con "DURLAST" en dorado, "TELSTAR" dorado con filete oscuro en el
  // hexágono de arriba y "OFFICIAL WORLDCUP MEXICO 1970" en dorado a cada lado.
  'mexico-1970-telstar': {
    layout: TI,
    decor: 'telstar',
    orient: TELSTAR_FRONT,
    base: '#f4f3ee',
    seam: '#8d8b84',
    colors: ['#121212'],
    finish: STITCHED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR',
        font: 'heavy',
        outline: true,
        fill: GOLD,
        stroke: 0.07,
        dir: [0.08, 0.68, 0.73],
        snap: 'hexagon',
        width: 0.42,
        color: '#5a4310',
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nWORLDCUP\nMEXICO\n1970',
        font: 'condensed',
        dir: [-0.56, 0.24, 0.79],
        snap: 'hexagon',
        width: 0.44,
        color: GOLD,
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nWORLDCUP\nMEXICO\n1970',
        font: 'condensed',
        dir: [0.72, 0.24, 0.65],
        snap: 'hexagon',
        width: 0.44,
        color: GOLD,
      },
      {
        kind: 'text',
        text: 'DURLAST',
        font: 'heavy',
        outline: true,
        fill: GOLD,
        stroke: 0.05,
        dir: [0.12, -0.06, 0.99],
        snap: 'pentagon',
        width: 0.3,
        color: '#5a4310',
      },
    ],
  },
  // Igual corte; "TELSTAR" hueco con "durlast" negro debajo y, a cada lado, "official world cup
  // 1974" en negras condensadas grandes.
  'alemania-1974-telstar-durlast': {
    layout: TI,
    decor: 'telstar',
    orient: TELSTAR_FRONT,
    base: '#f7f6f1',
    seam: '#8d8b84',
    colors: ['#141414'],
    finish: STITCHED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR',
        font: 'heavy',
        outline: true,
        fill: '#ffffff',
        stroke: 0.12,
        dir: [0.06, 0.74, 0.67],
        width: 0.34,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'durlast®',
        font: 'heavy',
        dir: [0.07, 0.6, 0.8],
        width: 0.26,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'official\nworld cup\n1974',
        font: 'impact',
        dir: [-0.62, 0.18, 0.76],
        snap: 'hexagon',
        width: 0.5,
        color: '#141414',
      },
      {
        kind: 'text',
        text: 'official\nworld cup\n1974',
        font: 'impact',
        dir: [0.67, 0.18, 0.72],
        snap: 'hexagon',
        width: 0.5,
        color: '#141414',
      },
    ],
  },
  // Tríadas negras gruesas que dejan 12 círculos blancos, cada uno con una línea fina por dentro.
  'argentina-1978-tango': {
    layout: TI,
    decor: 'tango',
    orient: TANGO_FRONT,
    stamps: [{ on: 'hexagons', motif: 'tango', size: TRIAD_SIZE }],
    base: '#f8f7f2',
    seam: '#a3a29c',
    colors: ['#121212'],
    finish: STITCHED,
    view: [0, 0],
    decals: [
      ...tangoName('River Plate', '#121212'),
      {
        kind: 'text',
        text: 'Official\nWorld Cup\n1978',
        font: 'book',
        dir: LEGEND_PENTAGON,
        snap: 'pentagon',
        width: 0.25,
        color: '#121212',
      },
    ],
  },
  'espana-1982-tango-espana': {
    layout: TI,
    decor: 'tango',
    orient: TANGO_FRONT,
    stamps: [{ on: 'hexagons', motif: 'tango', size: TRIAD_SIZE }],
    base: '#fafaf6',
    seam: '#a3a29c',
    colors: ['#121212'],
    finish: STITCHED,
    view: [0, 0],
    decals: [
      ...tangoName('España', '#121212'),
      {
        kind: 'text',
        text: 'Official\nWorld Cup Ball\n1982\n---\nBallon Officiel\nCoupe du Monde\n1982',
        font: 'grotesk',
        dir: LEGEND_PENTAGON,
        snap: 'pentagon',
        width: 0.25,
        color: '#121212',
      },
    ],
  },
  // Tríadas negras con grecas escalonadas y pirámides blancas; "azteca" en el pentágono del frente.
  'mexico-1986-azteca': {
    layout: TI,
    decor: 'azteca',
    orient: AZTECA_ORIENT,
    stamps: [{ on: 'hexagons', motif: 'azteca', size: TRIAD_SIZE }],
    base: '#f7f7f3',
    seam: '#a9a8a2',
    colors: ['#151515', '#f7f7f3'],
    finish: STITCHED,
    view: AZTECA_VIEW,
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
        dir: AZTECA_LEGEND,
        snap: 'pentagon',
        width: 0.2,
        color: '#262626',
      },
    ],
  },
  // Tríadas negras con un friso de espirales blanco a lo largo de los lados y tres cabezas de
  // león etruscas, una en cada brazo; el nombre arriba a la derecha y la leyenda abajo.
  'italia-1990-etrusco-unico': {
    layout: TI,
    decor: 'etrusco',
    orient: TANGO_FRONT,
    stamps: [{ on: 'hexagons', motif: 'etrusco', size: TRIAD_SIZE }],
    base: '#f8f8f5',
    seam: '#a9a8a2',
    colors: ['#151619', '#f8f8f5', '#c9c9c6'],
    finish: STITCHED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'ETRVSCO™',
        font: 'etruscan',
        dir: [0.5, 0.36, 0.79],
        width: 0.19,
        color: '#16171a',
      },
      {
        kind: 'text',
        text: 'UNICO',
        font: 'roman',
        dir: [0.53, 0.22, 0.82],
        width: 0.24,
        color: '#16171a',
      },
      {
        kind: 'text',
        text: 'Official\nWorld Cup Ball\n1990\n---\nBallon Officiel\nCoupe du Monde\n1990',
        font: 'grotesk',
        dir: LEGEND_PENTAGON,
        snap: 'pentagon',
        width: 0.25,
        color: '#16171a',
      },
    ],
  },
  // Tríadas negras con estrellas y planetas, y tres líneas finas que siguen sus bordes.
  'estados-unidos-1994-questra': {
    layout: TI,
    decor: 'questra',
    orient: NAME_ON_TOP,
    stamps: [{ on: 'hexagons', motif: 'questra', size: TRIAD_SIZE }],
    base: '#fbfbf8',
    seam: '#a9a8a2',
    colors: ['#141414', '#fbfbf8', '#8b8b8b'],
    finish: { ...STITCHED, roughness: 0.36, clearcoat: 0.6 },
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'questra',
        font: 'italic',
        outline: true,
        fill: '#d6d6d6',
        dir: [-0.02, 0.46, 0.89],
        width: 0.3,
        color: '#1b1b1b',
      },
      {
        kind: 'text',
        text: 'OFFICIAL MATCH\nBALL OF THE\nWORLD CUP\n1994',
        font: 'condensed',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.27,
        color: '#151515',
      },
    ],
  },
  // Tríadas azul violeta con plumas de gallo y puntas rojas: la bandera francesa.
  'francia-1998-tricolore': {
    layout: TI,
    decor: 'tricolore',
    orient: NAME_ON_TOP,
    stamps: [{ on: 'hexagons', motif: 'tricolore', size: TRIAD_SIZE }],
    pattern: 'honeycomb',
    base: '#f6f7f6',
    seam: '#a9a8a2',
    colors: ['#3b3a96', '#f6f7f6', '#c8283f', '#a9a6e0'],
    finish: { ...STITCHED, roughness: 0.34, clearcoat: 0.65 },
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'Tricolore',
        font: 'italic',
        dir: [-0.02, 0.5, 0.87],
        width: 0.3,
        color: '#26263a',
      },
      {
        kind: 'text',
        text: 'OFFICIAL\nMATCH BALL\nOF THE\n1998 WORLD CUP\nFRANCE',
        font: 'condensed',
        dir: LOWER_LEFT,
        snap: 'pentagon',
        width: 0.27,
        color: '#3b3a96',
      },
    ],
  },
  // Blanco perla con malla de hexágonos en relieve y cuatro triángulos con garras: interior verde,
  // borde dorado ancho con filete verde y llamas rojas. De frente, el blanco entre dos de ellos,
  // uno a cada lado.
  'corea-japon-2002-fevernova': {
    layout: TI,
    decor: 'fevernova',
    orient: { front: 'cube-face', up: 'tetra', roll: Math.PI / 2 },
    stamps: [{ on: 'tetra', motif: 'fevernova', size: 1.4 }],
    pattern: 'honeycomb',
    base: '#e8e6dc',
    seam: '#b4b1a6',
    colors: ['#c9a548', '#c8202a', '#2f7347', '#efd88e', '#8e1a1f'],
    finish: { ...STITCHED, roughness: 0.28, clearcoat: 0.75 },
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'OFFICIAL\nMATCH\nBALL\n2002',
        font: 'grotesk',
        dir: [-0.8, 0.1, 0.6],
        width: 0.2,
        color: '#f4f1e6',
      },
      {
        kind: 'text',
        text: 'FEVERNOVA',
        font: 'grotesk',
        dir: [0.84, -0.12, 0.53],
        width: 0.26,
        tilt: -Math.PI / 2,
        color: '#f4f1e6',
      },
    ],
  },
  // 6 hélices en reloj de arena y 8 turbinas: banda negra que engorda en los lóbulos, filetes
  // dorados y líneas grises en las turbinas; el emblema "+TEAMGEIST" en el lóbulo de arriba de
  // la hélice vertical, que queda a la derecha.
  'alemania-2006-teamgeist': {
    layout: { kind: 'propellers' },
    decor: 'teamgeist',
    orient: { front: 'cube-face', up: 'cube-face' },
    base: '#fbfbf9',
    seam: '#c4c4c0',
    colors: ['#111111', '#c5a24a'],
    finish: BONDED,
    view: [0, 0.5],
    decals: [
      {
        kind: 'teamgeist',
        dir: [0, 0.36, 0.93],
        width: 0.17,
        color: '#111111',
        fill: '#c5a24a',
      },
    ],
  },
  // Anillos triangulares de esquinas redondeadas con rayado de colores (los 11 colores de las 11
  // lenguas) y filete amarillo; de frente, el hueco blanco entre tres de ellos, con el nombre.
  'sudafrica-2010-jabulani': {
    layout: { kind: 'cells', seeds: 'cube-vertices', twist: 0.16 },
    decor: 'jabulani',
    orient: { front: 'anti-tetra', up: 'tetra', roll: Math.PI / 3 },
    stamps: [{ on: 'tetra', motif: 'jabulani', size: 0.98 }],
    base: '#ffffff',
    seam: '#c4c4c0',
    colors: [
      '#141012',
      '#e8b520',
      '#2f8a3a',
      '#c8341f',
      '#e8781e',
      '#e8c22a',
      '#7a1a2c',
      '#2f8a3a',
    ],
    finish: BONDED,
    view: [0, 0],
    decals: [
      {
        kind: 'text',
        text: 'JABULANI',
        font: 'rounded',
        dir: [0, 0.05, 1],
        width: 0.16,
        color: '#2c2c2c',
      },
      {
        kind: 'text',
        text: 'OFFICIAL MATCH BALL',
        font: 'condensed',
        dir: [0, -0.07, 1],
        width: 0.12,
        color: '#444444',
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
    stamps: [{ on: 'icosahedron', motif: 'telstar18', size: 0.56 }],
    base: '#ffffff',
    seam: '#c4c4c0',
    colors: ['#121212', '#3b3b3b', '#6e6e6e', '#a5a5a5', '#d0d0d0'],
    finish: BONDED,
    view: [-0.1, 0],
    decals: [
      {
        kind: 'text',
        text: 'TELSTAR',
        font: 'pixel',
        dir: [0.3, -0.5, 0.81],
        width: 0.3,
        color: '#b1744a',
      },
      {
        kind: 'text',
        text: '18\nOFFICIAL\nMATCH BALL',
        font: 'pixel',
        sub: 1,
        dir: [0.3, -0.68, 0.67],
        width: 0.2,
        color: '#b1744a',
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
  // Estados Unidos) con filete blanco y dorado y su dibujo: hojas de arce, grecas o estrellas.
  'norteamerica-2026-trionda': {
    layout: { kind: 'cells', seeds: 'tetrahedron', twist: 0.2 },
    decor: 'trionda',
    orient: { front: 'anti-tetra', up: 'tetra' },
    base: '#fbfbfa',
    seam: '#b9b9b6',
    colors: [
      '#c81f2c',
      '#23864a',
      '#2a74cf',
      '#e2584f',
      '#4fb46c',
      '#6fb3ee',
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
