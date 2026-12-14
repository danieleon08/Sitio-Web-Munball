import { BALLS } from '../data/balls.data';

/**
 * Presentaciones en que se vende cada balón y colecciones completas. Es la única fuente de
 * precios del sitio: catálogo, ficha, WhatsApp, SEO, llms.txt e imágenes para compartir leen de aquí.
 */
export type PresentationId = 'plastico' | 'acrilico';

/**
 * Ficha técnica que trae cada presentación:
 * - `basica`: impresa en la caja (sede, campeón y resultado de la final) y un código QR, sin
 *   chip, que abre la ficha completa del balón al escanearlo (`/detail/:mundial/info?caja=plastico`).
 * - `avanzada`: sticker con chip NFC inteligente y código QR que abren la ficha completa
 *   del balón en el celular (`/detail/:mundial/info`), en cualquier momento.
 */
export type DatasheetKind = 'basica' | 'avanzada';

export interface Datasheet {
  kind: DatasheetKind;
  /** Nombre corto: "Ficha técnica básica impresa". */
  label: string;
  /** Qué trae y cómo se consulta. */
  detail: string;
}

export interface Presentation {
  id: PresentationId;
  /** Nombre completo (ficha, WhatsApp, datos estructurados). */
  name: string;
  /** Nombre corto para botones y etiquetas. */
  shortName: string;
  description: string;
  includes: string[];
  datasheet: Datasheet;
  /** Precio en COP, sin decimales. */
  price: number;
}

export const PRESENTATIONS: readonly Presentation[] = [
  {
    id: 'plastico',
    name: 'Caja de plástico transparente',
    shortName: 'Caja plástica',
    description:
      'La réplica protegida en una caja de plástico transparente, con la ficha básica del Mundial impresa al frente y un código QR para ver la ficha técnica del balón en el celular. Lista para exhibir o regalar.',
    includes: [
      'Réplica mini del balón',
      'Caja de plástico transparente',
      'Ficha técnica básica impresa en la caja',
      'Código QR con la ficha técnica del balón',
    ],
    datasheet: {
      kind: 'basica',
      label: 'Ficha técnica impresa y código QR',
      detail:
        'Impresa en la caja: sede, año, campeón y resultado de la final de ese Mundial. Y un código QR en un costado: escanéalo con la cámara del celular y abre la ficha completa del balón (historia, datos curiosos y ficha técnica).',
    },
    price: 39_500,
  },
  {
    id: 'acrilico',
    name: 'Caja de acrílico con soporte',
    shortName: 'Caja de acrílico',
    description:
      'Una caja de acrílico un poco más grande, con soporte para lucir el balón y un sticker con chip inteligente NFC para consultar su ficha técnica desde el celular.',
    includes: [
      'Réplica mini del balón',
      'Caja de acrílico, un poco más grande',
      'Soporte de plástico',
      'Sticker con chip inteligente NFC y código QR con la ficha técnica del balón',
    ],
    datasheet: {
      kind: 'avanzada',
      label: 'Ficha técnica avanzada con chip NFC',
      detail:
        'Sticker con chip inteligente NFC y código QR: acerca el celular o escanéalo con la cámara y abre la ficha completa del balón (historia, datos curiosos y ficha técnica) cuando quieras.',
    },
    price: 55_000,
  },
];

export const DEFAULT_PRESENTATION: PresentationId = 'acrilico';

export function presentationById(id: PresentationId): Presentation {
  return PRESENTATIONS.find((item) => item.id === id) ?? PRESENTATIONS[0];
}

export const LOWEST_PRICE = Math.min(...PRESENTATIONS.map((item) => item.price));
export const HIGHEST_PRICE = Math.max(...PRESENTATIONS.map((item) => item.price));

// ---------------------------------------------------------------------------
// Colección completa
// ---------------------------------------------------------------------------

export type CollectionId = 'madera' | 'acrilico';

export interface Collection {
  id: CollectionId;
  /** Nombre completo (WhatsApp, datos estructurados). */
  name: string;
  /** Nombre corto para etiquetas. */
  shortName: string;
  description: string;
  includes: string[];
  /** Ficha técnica que acompaña a cada balón de la colección. */
  datasheet: Datasheet;
  /** Trae un balón adicional de obsequio. */
  giftBall: boolean;
  /** Precio de la colección completa en COP, sin decimales (confirmado por el negocio). */
  price: number;
}

export const COLLECTIONS: readonly Collection[] = [
  {
    id: 'madera',
    name: 'Caja de colección de madera',
    shortName: 'Caja de colección',
    description: `Los ${BALLS.length} balones en una caja de colección de madera de 24 casillas, cada uno sobre la placa de su Mundial, más un balón de obsequio. Su placa con código QR y chip NFC abre la colección en 3D y la ficha de cada balón.`,
    includes: [
      `Los ${BALLS.length} balones de los Mundiales`,
      'Caja de colección de madera de 24 casillas',
      'Placa por Mundial: sede, año, campeón y finalistas',
      'Placa con código QR y chip NFC para ver los detalles de la colección',
      'Un balón de obsequio',
    ],
    datasheet: {
      kind: 'avanzada',
      label: 'Detalles de la colección con QR y chip NFC',
      detail:
        'Cada casilla lleva la placa de su Mundial con sede, año, campeón y finalistas. Y la placa de la colección trae un código QR y un chip NFC: acerca el celular o escanéalo y abre la colección en 3D; toca cualquier balón para ver su ficha completa.',
    },
    giftBall: true,
    price: 349_500,
  },
  {
    id: 'acrilico',
    name: 'Colección completa en caja de acrílico',
    shortName: 'Caja de acrílico',
    description: `Los ${BALLS.length} balones, cada uno en su caja de acrílico con soporte y sticker con chip inteligente NFC para ver su ficha técnica avanzada en el celular.`,
    includes: [
      `Los ${BALLS.length} balones de los Mundiales`,
      `${BALLS.length} cajas de acrílico con soporte`,
      'Chip inteligente NFC y código QR en cada caja',
    ],
    datasheet: PRESENTATIONS[1].datasheet,
    giftBall: false,
    price: 1_150_000,
  },
];

export function collectionById(id: CollectionId): Collection {
  return COLLECTIONS.find((item) => item.id === id) ?? COLLECTIONS[0];
}

/** Precio de una colección completa. Los precios se editan en `COLLECTIONS`. */
export function collectionPrice(collection: Collection): number {
  return collection.price;
}

export const LOWEST_COLLECTION_PRICE = Math.min(...COLLECTIONS.map(collectionPrice));
export const HIGHEST_COLLECTION_PRICE = Math.max(...COLLECTIONS.map(collectionPrice));
