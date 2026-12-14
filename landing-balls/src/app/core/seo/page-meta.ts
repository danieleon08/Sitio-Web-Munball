import { LOWEST_PRICE } from '../config/presentations';
import { SITE } from '../config/site.config';
import { Ball } from '../models/ball.model';
import { formatCop } from '../utils/format';

/**
 * Titles y descriptions de cada página. Límites recomendados para que Google no los corte.
 * Un test (seo-content.spec.ts) verifica los límites en todas las páginas.
 */
export const TITLE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** Sufijo de marca de todos los titles (sale de SITE.name). */
const BRAND = ` | ${SITE.name}`;
const FROM = formatCop(LOWEST_PRICE);

/** Devuelve la primera opción que cabe en el límite (o la más corta si ninguna cabe). */
function fit(options: string[], max: number): string {
  return (
    options.find((text) => text.length <= max) ??
    [...options].sort((a, b) => a.length - b.length)[0]
  );
}

export const HOME_META = {
  title: fit(
    [
      `Réplicas de balones de los Mundiales en Colombia${BRAND}`,
      `Réplicas de balones mundialistas en Colombia${BRAND}`,
      `Réplicas de balones de los Mundiales${BRAND}`,
    ],
    TITLE_MAX,
  ),
  description: `Réplicas mini de los 23 balones de los Mundiales desde ${FROM}: caja plástica con ficha impresa y QR o acrílica con chip NFC. Envíos a toda Colombia.`,
};

export const GIFTS_META = {
  title: `Regalos para hinchas de fútbol${BRAND}`,
  description: `Regala el balón del Mundial que marcó su vida: réplicas en caja desde ${FROM}. Envíos a toda Colombia y tienda en Bogotá.`,
};

export function ballTitle(ball: Ball): string {
  const { year } = ball.worldCup;
  return fit(
    [
      `Réplica balón ${ball.name} Mundial ${year}${BRAND}`,
      `Réplica balón ${ball.name} ${year}${BRAND}`,
      `Balón ${ball.name} ${year}${BRAND}`,
      `${ball.name} ${year}${BRAND}`,
    ],
    TITLE_MAX,
  );
}

export function ballDescription(ball: Ball): string {
  const { host, year } = ball.worldCup;
  return fit(
    [
      `Réplica mini del balón ${ball.name} (${host} ${year}) desde ${FROM}: caja plástica con ficha impresa y QR o acrílica con chip NFC. Envíos a Colombia.`,
      `Réplica mini del balón ${ball.name} del Mundial ${year} desde ${FROM}: caja plástica con ficha impresa y QR o acrílica con chip NFC.`,
      `Réplica mini del balón ${ball.name} (${host} ${year}) desde ${FROM}, en caja plástica o de acrílico con soporte. Envíos a toda Colombia.`,
      `Réplica mini del balón ${ball.name} del Mundial ${year} desde ${FROM}, en caja plástica o de acrílico con soporte. Envíos a toda Colombia.`,
      `Réplica mini del balón ${ball.name} del Mundial ${year} desde ${FROM}, en caja plástica o de acrílico. Envíos a toda Colombia.`,
    ],
    DESCRIPTION_MAX,
  );
}
