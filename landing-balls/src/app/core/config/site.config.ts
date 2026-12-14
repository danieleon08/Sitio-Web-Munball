/**
 * Datos del negocio. Todo lo que cambie de FutGallery (marca, contacto, envíos, caja)
 * se edita aquí y se refleja en toda la landing, el SEO, el sitemap y el llms.txt.
 * Colores y tipografías: src/styles.css (tokens) y core/config/brand.ts (canvas).
 *
 * TODO(FutGallery): reemplaza los valores marcados como placeholder o supuesto.
 * Ver docs/seo-brief.md.
 */
export const SITE = {
  /** Nombre comercial. Aparece en títulos, schema.org, mensajes de WhatsApp y textos legales. */
  name: 'FutGallery',
  /** Eslogan: footer, imagen para compartir, llms.txt y schema.org. */
  slogan: 'Convierte el fútbol en tu galería personal',
  /** Prefijo de los SKU del schema.org (FG-2014, FG-COLECCION…). */
  skuPrefix: 'FG',
  /** Dominio de producción, sin barra final. Se usa para canonical, sitemap, Open Graph y el QR del sticker. */
  url: 'https://futgallery.com.co', // placeholder
  /** Descripción general del negocio (meta description por defecto y schema.org). */
  description:
    'Tienda de coleccionables de fútbol: réplicas en miniatura de los balones de todos los Mundiales, en caja de colección con su historia. Envíos a toda Colombia.',
  locale: 'es_CO',
  /** Fecha de la última edición del catálogo o los textos (lastmod del sitemap). */
  contentUpdated: '2026-12-07',

  contact: {
    /** Número de WhatsApp con indicativo y sin signos: 57 + número. */
    whatsapp: '573182018778',
    whatsappDisplay: '+57 318 201 8778',
    email: 'dflp2005@gmail.com',
    /** Usuario de Instagram, sin @. */
    instagram: '_futgallery_',
    /** Perfil de Instagram (enlaces del sitio y `sameAs` de schema.org). */
    instagramUrl: 'https://www.instagram.com/_futgallery_',
    city: 'Bogotá, Colombia',
    hours: 'Lunes a sábado, 9:00 a. m. – 7:00 p. m.', // supuesto
  },

  /** Punto físico. Debe coincidir letra por letra con Google Business Profile. */
  store: {
    streetAddress: 'Carrera 20A #172-57',
    locality: 'Bogotá',
    region: 'Bogotá D.C.',
    country: 'CO',
    display: 'Carrera 20A #172-57, Bogotá',
    /** Horario en formato schema.org. */
    openingHours: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: '09:00',
      closes: '19:00',
    }, // supuesto
  },

  /** Diámetro aproximado de la réplica en cm (igual en las dos presentaciones). Confirmado el 2026-12-06. */
  ballDiameterCm: 8,
  /** Tamaño de la réplica en texto. Precios: presentations.ts. */
  ballSize: 'Réplica mini de ≈ 8 cm de diámetro',

  shipping: {
    coverage: 'Envíos a toda Colombia',
    time: '2 a 5 días hábiles según la ciudad', // placeholder
  },

  /** Cambios solo por defecto de fábrica o daño en el envío. */
  returns: {
    days: 5, // supuesto
    summary:
      'Cambio por defecto de fábrica o daño en el envío, dentro de los 5 días siguientes a la entrega.',
  },

  payments: ['Transferencia bancaria', 'Nequi', 'Daviplata', 'Tarjeta (link de pago)'], // placeholder

  analytics: {
    /** ID de Google Analytics 4 (G-XXXXXXX). Vacío = no se carga nada. */
    ga4Id: '',
  },
} as const;

/** Enlace a Google Maps con la dirección del punto físico. */
export const STORE_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  `${SITE.name}, ${SITE.store.streetAddress}, ${SITE.store.locality}, Colombia`,
)}`;
