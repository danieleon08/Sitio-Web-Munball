/** Época del balón: agrupa el catálogo y alimenta los filtros. */
export type BallEra = 'cuero' | 'clasica' | 'tecnologica';

/**
 * Motivo gráfico del balón. El aspecto real (3D y fotos del catálogo) se define en
 * shared/ui/presentation-3d/ball-designs.ts; esto solo se usa si un balón no está allí.
 * - `panels`: balones de cuero con gajos y cordón.
 * - `telstar`: pentágonos negros y hexágonos blancos.
 * - `tango`: tríadas que forman doce círculos.
 * - `flame`: triángulos curvos (Fevernova, Jabulani, Al Rihla, Trionda).
 * - `propeller`: paneles en hélice (Teamgeist, Brazuca).
 * - `pixel`: Telstar 18, pentágonos pixelados.
 */
export type BallMotif = 'panels' | 'telstar' | 'tango' | 'flame' | 'propeller' | 'pixel';

export interface BallArt {
  motif: BallMotif;
  /** Color base de la esfera. */
  base: string;
  /** Colores del motivo, en orden de uso. */
  colors: string[];
  /** Solo `panels`: cantidad de gajos verticales visibles. */
  strips?: number;
  /** Solo `panels`: dibuja el cordón de cuero. */
  laces?: boolean;
}

export interface BallSpec {
  label: string;
  value: string;
}

export interface WorldCupInfo {
  /** Número de edición del Mundial (1 = 1930). */
  edition: number;
  year: number;
  host: string;
  /** Campeón. Vacío si aún no se ha cargado el dato. */
  champion?: string;
  /** Resultado de la final, p. ej. "Brasil 4-1 Italia". */
  final?: string;
  finalVenue?: string;
  topScorer?: string;
  teams: number;
}

export interface Ball {
  slug: string;
  name: string;
  /** Frase corta para tarjetas y SEO. */
  tagline: string;
  era: BallEra;
  manufacturer: string;
  /** Marca la pieza como edición destacada en el catálogo. */
  featured?: boolean;
  /** Agotado: se informa en la ficha y en los datos estructurados. */
  soldOut?: boolean;
  worldCup: WorldCupInfo;
  /** Párrafos de la historia del balón. */
  story: string[];
  /** Datos curiosos para coleccionistas. */
  facts: string[];
  /** Ficha técnica del balón original. */
  specs: BallSpec[];
  art: BallArt;
}

/** Crédito que exige la licencia libre de una foto de Wikimedia Commons. */
export interface ImageCredit {
  author: string;
  /** Nombre corto de la licencia, p. ej. "CC BY-SA 4.0" o "Dominio público". */
  license: string;
  licenseUrl?: string;
  /** Página de la foto en Wikimedia Commons. */
  sourceUrl: string;
}

/** Foto que ilustra un dato curioso. */
export interface FactImage {
  /** Ruta pública, p. ej. `/facts/brasil-2014-brazuca-0.webp`. */
  src: string;
  width: number;
  height: number;
  /** Qué se ve en la foto. */
  alt: string;
  credit: ImageCredit;
}

/** Título corto y foto de un dato curioso; el texto del dato vive en `Ball.facts`. */
export interface FactMedia {
  title: string;
  image: FactImage;
}

/** Foto del balón original del Mundial; va debajo de la historia en las dos fichas del balón. */
export interface OriginalBallPhoto extends FactImage {
  /** Pie de foto: qué balón exacto se ve (y dónde está, si es de un museo). */
  caption: string;
}

/** Dato curioso completo, listo para mostrar. */
export interface BallFact extends FactMedia {
  text: string;
}

export interface EraInfo {
  id: BallEra;
  label: string;
  range: string;
  description: string;
}
