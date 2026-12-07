/**
 * Datos del negocio. Todo lo que cambie de MundBall (contacto, envíos, caja)
 * se edita aquí y se refleja en toda la landing, el SEO, el sitemap y el llms.txt.
 *
 * TODO(MundBall): reemplaza los valores marcados como placeholder o supuesto.
 * Ver docs/seo-brief.md.
 */
export const SITE = {
  name: 'MundBall',
  /** Dominio de producción, sin barra final. Se usa para canonical, sitemap y Open Graph. */
  url: 'https://mundball.co', // placeholder
  description:
    'Réplicas exactas en miniatura de los balones de todos los Mundiales, en caja de colección con su historia. Envíos a toda Colombia.',
  locale: 'es_CO',
  /** Fecha de la última edición del catálogo o los textos (lastmod del sitemap). */
  contentUpdated: '2026-12-06',

  contact: {
    /** Número de WhatsApp con indicativo y sin signos: 57 + número. */
    whatsapp: '573182018778',
    whatsappDisplay: '+57 318 201 8778',
    email: 'dflp2005@gmail.com',
    instagram: 'mundball', // placeholder, sin @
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
