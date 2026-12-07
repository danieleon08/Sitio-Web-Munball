import {
  COLLECTIONS,
  HIGHEST_COLLECTION_PRICE,
  LOWEST_PRICE,
  PRESENTATIONS,
  collectionPrice,
} from '../config/presentations';
import { BALLS } from '../data/balls.data';
import { SITE, STORE_MAPS_URL } from '../config/site.config';
import { Ball } from '../models/ball.model';
import { ballPath } from '../services/ball-catalog';
import { formatCop } from '../utils/format';
import { DEFAULT_OG_IMAGE, JsonLd, absoluteUrl } from './seo';

/**
 * Constructores de datos estructurados (schema.org). Solo usan datos reales del negocio
 * (site.config.ts y balls.data.ts): si un dato no existe, la propiedad no se publica.
 */

const STORE_ID = `${SITE.url}/#store`;
const WEBSITE_ID = `${SITE.url}/#website`;

export function storeSchema(): JsonLd {
  const { store, contact } = SITE;
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': STORE_ID,
    name: SITE.name,
    slogan: SITE.slogan,
    url: `${SITE.url}/`,
    description: SITE.description,
    logo: absoluteUrl('/og/logo.png'),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    email: contact.email,
    telephone: `+${contact.whatsapp}`,
    priceRange: `${formatCop(LOWEST_PRICE)} – ${formatCop(HIGHEST_COLLECTION_PRICE)}`,
    currenciesAccepted: 'COP',
    paymentAccepted: SITE.payments.join(', '),
    address: {
      '@type': 'PostalAddress',
      streetAddress: store.streetAddress,
      addressLocality: store.locality,
      addressRegion: store.region,
      addressCountry: store.country,
    },
    hasMap: STORE_MAPS_URL,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: store.openingHours.days,
      opens: store.openingHours.opens,
      closes: store.openingHours.closes,
    },
    areaServed: { '@type': 'Country', name: 'Colombia' },
    sameAs: [`https://instagram.com/${contact.instagram}`],
  };
}

export function websiteSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE.name,
    description: SITE.description,
    url: `${SITE.url}/`,
    inLanguage: 'es-CO',
    publisher: { '@id': STORE_ID },
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(items: { question: string; answer: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}

export function ballListSchema(balls: readonly Ball[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Réplicas de los balones de los Mundiales',
    numberOfItems: balls.length,
    itemListElement: balls.map((ball, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: absoluteUrl(ballPath(ball)),
      name: `Réplica del balón ${ball.name} (${ball.worldCup.host} ${ball.worldCup.year})`,
    })),
  };
}

export function productSchema(ball: Ball): JsonLd {
  const { host, year } = ball.worldCup;
  const url = absoluteUrl(ballPath(ball));
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: `Réplica mini del balón ${ball.name} (${host} ${year})`,
    description: `${ball.tagline} ${ball.story[0]}`,
    // Imagen para compartir (1200 × 630) y foto cuadrada del balón (768 × 768).
    image: [absoluteUrl(`/og/${ball.slug}.jpg`), absoluteUrl(`/balls/${ball.slug}.webp`)],
    sku: `${SITE.skuPrefix}-${year}`,
    brand: { '@type': 'Brand', name: SITE.name },
    category: 'Coleccionables de fútbol',
    url,
    additionalProperty: [
      {
        '@type': 'PropertyValue',
        name: 'Diámetro aproximado del balón',
        value: SITE.ballDiameterCm,
        unitCode: 'CMT',
        unitText: 'cm',
      },
      ...PRESENTATIONS.map((presentation) => ({
        '@type': 'PropertyValue',
        name: `Ficha técnica en ${presentation.shortName.toLowerCase()}`,
        value: presentation.datasheet.detail,
      })),
    ],
    // Una oferta por presentación (caja plástica y caja de acrílico).
    offers: PRESENTATIONS.map((presentation) => ({
      '@type': 'Offer',
      name: presentation.name,
      description: presentation.datasheet.detail,
      sku: `${SITE.skuPrefix}-${year}-${presentation.id.toUpperCase()}`,
      url,
      price: presentation.price,
      priceCurrency: 'COP',
      availability: ball.soldOut ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': STORE_ID },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'CO',
        returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow',
        merchantReturnDays: SITE.returns.days,
        refundType: 'https://schema.org/ExchangeRefund',
      },
    })),
  };
}

/** Colección completa de los balones: una oferta por presentación (caja de colección de madera y cajas de acrílico). */
export function collectionSchema(): JsonLd {
  const url = absoluteUrl('/#catalogo');
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${SITE.url}/#coleccion`,
    name: `Colección completa: réplicas mini de los ${BALLS.length} balones de los Mundiales`,
    description: COLLECTIONS.map((collection) => collection.description).join(' '),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    sku: `${SITE.skuPrefix}-COLECCION`,
    brand: { '@type': 'Brand', name: SITE.name },
    category: 'Coleccionables de fútbol',
    url,
    offers: COLLECTIONS.map((collection) => ({
      '@type': 'Offer',
      name: collection.name,
      description: collection.includes.join(', '),
      sku: `${SITE.skuPrefix}-COLECCION-${collection.id.toUpperCase()}`,
      url,
      price: collectionPrice(collection),
      priceCurrency: 'COP',
      availability: 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@id': STORE_ID },
    })),
  };
}
