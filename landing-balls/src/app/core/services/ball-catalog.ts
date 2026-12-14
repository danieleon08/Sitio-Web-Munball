import { Injectable } from '@angular/core';
import { PresentationId } from '../config/presentations';
import { BALLS, ERAS } from '../data/balls.data';
import { Ball, BallEra, EraInfo } from '../models/ball.model';

/** Quita tildes y pasa a minúsculas para comparar búsquedas. */
export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
}

/** Ficha de un balón, con precios y pedido: `/detail/mundial-2014`. */
export function ballPath(ball: Ball): string {
  return `/detail/${detailKey(ball)}`;
}

/**
 * Ficha del dueño, sin precios ni compra: `/detail/mundial-2014/info`.
 * Es la dirección que lleva el sticker NFC de cada caja de acrílico.
 */
export function ownerPath(ball: Ball): string {
  return `${ballPath(ball)}/info`;
}

/** Parámetro de la ficha del dueño que dice de qué caja viene: `?caja=plastico`. */
export const OWNER_BOX_PARAM = 'caja';

/**
 * Dirección que lleva el código de cada caja. La del acrílico (sticker NFC + QR) es la ficha del
 * dueño tal cual; la del QR de la caja plástica añade `?caja=plastico` para que la ficha muestre
 * esa caja y lo que trae.
 */
export function ownerLink(ball: Ball, box: PresentationId): string {
  return box === 'plastico' ? `${ownerPath(ball)}?${OWNER_BOX_PARAM}=plastico` : ownerPath(ball);
}

/** Segmento de las fichas de un balón: `mundial-2014`. */
export function detailKey(ball: Ball): string {
  return `mundial-${ball.worldCup.year}`;
}

/**
 * Fuente de datos del catálogo. Hoy lee el archivo local `balls.data.ts`;
 * si mañana el catálogo viene de una API, solo cambia esta clase.
 */
@Injectable({ providedIn: 'root' })
export class BallCatalog {
  /** Balones ordenados por año, del primero al último Mundial. */
  readonly all: readonly Ball[] = [...BALLS].sort((a, b) => a.worldCup.year - b.worldCup.year);
  readonly eras: readonly EraInfo[] = ERAS;
  readonly featured: readonly Ball[] = this.all.filter((ball) => ball.featured);

  bySlug(slug: string): Ball | undefined {
    return this.all.find((ball) => ball.slug === slug);
  }

  /** Balón del Mundial de un año. */
  byYear(year: number): Ball | undefined {
    return this.all.find((ball) => ball.worldCup.year === year);
  }

  /** Balón de un segmento `mundial-2014` (fichas del balón). Cualquier otro formato no existe. */
  byDetailKey(key: string): Ball | undefined {
    const match = /^mundial-(\d{4})$/.exec(key);
    return match ? this.byYear(Number(match[1])) : undefined;
  }

  eraInfo(era: BallEra): EraInfo | undefined {
    return this.eras.find((item) => item.id === era);
  }

  /** Filtra por época y por texto (nombre, año, sede, campeón o fabricante). */
  filter(era: BallEra | 'todas', query: string): Ball[] {
    const terms = normalize(query).split(/\s+/).filter(Boolean);
    return this.all.filter((ball) => {
      if (era !== 'todas' && ball.era !== era) return false;
      if (!terms.length) return true;
      const haystack = normalize(
        [
          ball.name,
          ball.worldCup.year,
          ball.worldCup.host,
          ball.worldCup.champion ?? '',
          ball.manufacturer,
        ].join(' '),
      );
      return terms.every((term) => haystack.includes(term));
    });
  }

  /** Balón anterior y siguiente en la línea de tiempo (para navegar entre fichas). */
  neighbors(slug: string): { prev?: Ball; next?: Ball } {
    const index = this.all.findIndex((ball) => ball.slug === slug);
    if (index === -1) return {};
    return { prev: this.all[index - 1], next: this.all[index + 1] };
  }
}
