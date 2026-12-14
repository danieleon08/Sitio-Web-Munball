import { COLLECTIONS, LOWEST_PRICE, PRESENTATIONS, collectionPrice } from '../config/presentations';
import { SITE } from '../config/site.config';
import { BALLS } from '../data/balls.data';
import { ballPath } from '../services/ball-catalog';
import { formatCop } from '../utils/format';
import { GIFTS_META, HOME_META } from './page-meta';
import { absoluteUrl } from './seo';

/**
 * Archivos para buscadores e IA generados desde el catálogo (los sirve server.ts).
 * Al agregar un balón o una página pública, aparecen aquí sin tocar nada más.
 */

export interface PublicPage {
  path: string;
  priority: string;
  /** Imágenes del producto (rutas relativas) para el sitemap de imágenes de Google. */
  images?: string[];
}

/** Foto del balón generada con `npm run balls` (la misma ruta que usa `app-ball-art`). */
const ballPhoto = (slug: string) => `/balls/${slug}.webp`;

/** Páginas públicas indexables. */
export function publicPages(): PublicPage[] {
  return [
    { path: '/', priority: '1.0' },
    { path: '/regalos-para-hinchas', priority: '0.8' },
    ...BALLS.map((ball) => ({
      path: ballPath(ball),
      priority: '0.7',
      images: [ballPhoto(ball.slug)],
    })),
  ];
}

function escapeXml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function buildSitemap(): string {
  const urls = publicPages()
    .map((page) => {
      const images = (page.images ?? [])
        .map(
          (image) =>
            `\n    <image:image>\n      <image:loc>${escapeXml(absoluteUrl(image))}</image:loc>\n    </image:image>`,
        )
        .join('');
      return `  <url>\n    <loc>${escapeXml(absoluteUrl(page.path))}</loc>\n    <lastmod>${SITE.contentUpdated}</lastmod>\n    <priority>${page.priority}</priority>${images}\n  </url>`;
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urls}\n</urlset>\n`;
}

/** llms.txt: resumen en Markdown para asistentes de IA (https://llmstxt.org). */
export function buildLlmsTxt(): string {
  const { store, contact, shipping, returns } = SITE;
  const presentations = PRESENTATIONS.map(
    (item) =>
      `  - ${item.name}: ${formatCop(item.price)}. Incluye: ${item.includes.join(', ').toLowerCase()}. ${item.datasheet.label}: ${item.datasheet.detail}`,
  ).join('\n');
  const collections = COLLECTIONS.map(
    (item) =>
      `  - ${item.name}: ${formatCop(collectionPrice(item))}. Incluye: ${item.includes.join(', ').toLowerCase()}.`,
  ).join('\n');
  const balls = BALLS.map(
    (ball) =>
      `- [${ball.name} (${ball.worldCup.host} ${ball.worldCup.year})](${absoluteUrl(ballPath(ball))}): ${ball.tagline} Desde ${formatCop(LOWEST_PRICE)}.`,
  ).join('\n');

  return `# ${SITE.name}

> ${SITE.name} ("${SITE.slogan}") es una tienda colombiana de coleccionables de fútbol. Hoy vende réplicas exactas en miniatura de los balones de los 23 Mundiales de fútbol (de Uruguay 1930 a Norteamérica 2026), en caja de plástico transparente o en caja de acrílico con soporte. La caja plástica trae una ficha técnica básica impresa (resultado de la final); la de acrílico, un sticker con chip NFC inteligente que abre la ficha técnica avanzada del balón en el celular. Tienda online con envíos a toda Colombia y punto de venta en Bogotá.

## Datos clave
- Producto: réplica mini de cada balón mundialista. Tamaño: ${SITE.ballSize}.
- Presentaciones (mismo precio para todos los balones):
${presentations}
- Colección completa (${BALLS.length} balones):
${collections}
- Compra: por WhatsApp (${contact.whatsappDisplay}). Pagos: ${SITE.payments.join(', ')}.
- Envíos: ${shipping.coverage}, ${shipping.time}. También se puede recoger en la tienda.
- Cambios: ${returns.summary}
- Punto de venta: ${store.display}. Horario: ${contact.hours}
- Contacto: ${contact.email} · Instagram @${contact.instagram} (${contact.instagramUrl})
- Nota: son réplicas de colección; ${SITE.name} no está afiliado a la FIFA ni a los fabricantes de los balones originales.

## Páginas principales
- [Inicio y colección completa](${absoluteUrl('/')}): ${HOME_META.description}
- [Regalos para hinchas de fútbol](${absoluteUrl('/regalos-para-hinchas')}): ${GIFTS_META.description}

## Los 23 balones
${balls}
`;
}
