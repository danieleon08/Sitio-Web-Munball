import { COLLECTIONS, PRESENTATIONS } from '../config/presentations';
import { SITE } from '../config/site.config';
import { BALLS } from '../data/balls.data';
import {
  DESCRIPTION_MAX,
  GIFTS_META,
  HOME_META,
  TITLE_MAX,
  ballDescription,
  ballTitle,
} from './page-meta';
import { collectionSchema, productSchema } from './schema';
import { buildLlmsTxt, buildSitemap, publicPages } from './site-files';

describe('Metadatos SEO', () => {
  const pages = [
    { name: 'home', title: HOME_META.title, description: HOME_META.description },
    { name: 'regalos', title: GIFTS_META.title, description: GIFTS_META.description },
    ...BALLS.map((ball) => ({
      name: ball.slug,
      title: ballTitle(ball),
      description: ballDescription(ball),
    })),
  ];

  it(`todos los titles caben en ${TITLE_MAX} caracteres y llevan la marca`, () => {
    for (const page of pages) {
      expect(page.title.length, page.name).toBeLessThanOrEqual(TITLE_MAX);
      expect(page.title, page.name).toContain(SITE.name);
    }
  });

  it(`todas las descriptions caben en ${DESCRIPTION_MAX} caracteres`, () => {
    for (const page of pages) {
      expect(page.description.length, page.name).toBeLessThanOrEqual(DESCRIPTION_MAX);
      expect(page.description.length, page.name).toBeGreaterThan(70);
    }
  });

  it('titles y descriptions son únicos', () => {
    expect(new Set(pages.map((p) => p.title)).size).toBe(pages.length);
    expect(new Set(pages.map((p) => p.description)).size).toBe(pages.length);
  });

  it('el Product tiene imagen y una oferta en COP por presentación, con política de cambios', () => {
    const schema = productSchema(BALLS[0]) as {
      image: string[];
      offers: Record<string, unknown>[];
    };
    expect(schema.image[0]).toMatch(/\/og\/.+\.jpg$/);
    expect(schema.image[1]).toMatch(/\/balls\/.+\.webp$/);
    expect(schema.offers.map((offer) => offer['price'])).toEqual(PRESENTATIONS.map((p) => p.price));
    expect(schema.offers.map((offer) => offer['price'])).toEqual([39_500, 55_000]);
    for (const offer of schema.offers) {
      expect(offer['priceCurrency']).toBe('COP');
      expect(offer['hasMerchantReturnPolicy']).toBeTruthy();
    }
  });

  it('el Product publica el diámetro de la réplica (≈ 8 cm)', () => {
    const schema = productSchema(BALLS[0]) as { additionalProperty: Record<string, unknown>[] };
    expect(schema.additionalProperty).toContainEqual(
      expect.objectContaining({ value: 8, unitCode: 'CMT' }),
    );
  });

  it('la colección completa publica una oferta por presentación con su precio', () => {
    const schema = collectionSchema() as { offers: Record<string, unknown>[] };
    expect(schema.offers.map((offer) => offer['price'])).toEqual([845_000, 1_150_000]);
    expect(schema.offers.map((offer) => offer['price'])).toEqual(COLLECTIONS.map((c) => c.price));
  });

  it('el SEO diferencia la ficha impresa (plástico) del chip NFC (acrílico)', () => {
    expect(HOME_META.description).toContain('ficha impresa');
    expect(HOME_META.description).toContain('NFC');
    expect(buildLlmsTxt()).toContain('chip NFC');
  });

  it('las descriptions muestran el precio "desde"', () => {
    expect(HOME_META.description).toContain('39.500');
    expect(ballDescription(BALLS[0])).toContain('39.500');
  });
});

describe('Archivos para buscadores e IA', () => {
  it('el sitemap incluye el home, regalos y los 23 balones', () => {
    const xml = buildSitemap();
    expect(publicPages().length).toBe(25);
    expect(xml.match(/<url>/g)?.length).toBe(25);
    expect(xml).toContain('/regalos-para-hinchas</loc>');
    for (const ball of BALLS) expect(xml).toContain(`/detail/mundial-${ball.worldCup.year}</loc>`);
    expect(xml).not.toContain('/info</loc>');
    expect(xml.match(/<image:loc>/g)?.length).toBe(BALLS.length);
    expect(xml).not.toContain('/og/');
  });

  it('llms.txt describe el negocio y enlaza cada balón', () => {
    const text = buildLlmsTxt();
    expect(text.startsWith(`# ${SITE.name}`)).toBe(true);
    expect(text).toContain(SITE.slogan);
    for (const ball of BALLS) expect(text).toContain(`/detail/mundial-${ball.worldCup.year}`);
  });
});
