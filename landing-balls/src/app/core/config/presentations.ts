import { BALLS } from '../data/balls.data';

/**
 * Presentaciones en que se vende cada balón y colecciones completas. Es la única fuente de
 * precios del sitio: catálogo, ficha, WhatsApp, SEO, llms.txt e imágenes para compartir leen de aquí.
 */
export type PresentationId = 'plastico' | 'acrilico';

/**
 * Ficha técnica que trae cada presentación:
 * - `basica`: impresa en la caja (sede, campeón y resultado de la final).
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
      'La réplica protegida en una caja de plástico transparente, con la ficha básica del Mundial impresa al frente. Lista para exhibir o regalar.',
    includes: [
      'Réplica mini del balón',
      'Caja de plástico transparente',
      'Ficha técnica básica impresa en la caja',
    ],
    datasheet: {
      kind: 'basica',
      label: 'Ficha técnica básica impresa',
      detail: 'Impresa en la caja: sede, año, campeón y resultado de la final de ese Mundial.',
    },
    price: 35_000,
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
      'Chip inteligente NFC con la ficha técnica del balón',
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

export const DEFAULT_PRESENTATION: PresentationId = 'plastico';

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
    description: `Los ${BALLS.length} balones en una caja de colección de madera de 24 casillas, cada uno sobre la placa de su Mundial, más un balón de obsequio.`,
    includes: [
      `Los ${BALLS.length} balones de los Mundiales`,
      'Caja de colección de madera de 24 casillas',
      'Placa por Mundial: sede, año, campeón y finalistas',
      'Un balón de obsequio',
    ],
    datasheet: {
      kind: 'basica',
      label: 'Ficha básica en cada placa',
      detail: 'Cada casilla lleva la placa de su Mundial con sede, año, campeón y finalistas.',
    },
    giftBall: true,
    price: 805_000,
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
