import { BALLS } from './balls.data';
import { FACT_MEDIA } from './fact-media.data';
import { ORIGINAL_BALL_PHOTOS } from './original-photos.data';

const COMMONS = /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/;

describe('Fotos de las fichas de los balones', () => {
  // El título, el alt y el crédito de cada foto se prueban en `fact-gallery.spec.ts`.
  it('cada balón tiene al menos 5 datos curiosos, cada uno con su foto y en orden', () => {
    for (const ball of BALLS) {
      const media = FACT_MEDIA[ball.slug] ?? [];
      expect(ball.facts.length, ball.slug).toBeGreaterThanOrEqual(5);
      expect(media.length, ball.slug).toBe(ball.facts.length);
      media.forEach((fact, i) => expect(fact.image.src).toBe(`/facts/${ball.slug}-${i}.webp`));
    }
  });

  it('las fotos de los datos curiosos no se repiten', () => {
    const sources = Object.values(FACT_MEDIA).flatMap((media) => media.map((m) => m.image.src));
    expect(new Set(sources).size).toBe(sources.length);
  });

  it('cada Mundial tiene la foto de su balón original, cuadrada y con crédito de Commons', () => {
    for (const ball of BALLS) {
      const photo = ORIGINAL_BALL_PHOTOS[ball.slug];
      expect(photo, ball.slug).toBeDefined();
      expect(photo.src).toBe(`/originals/${ball.slug}.webp`);
      expect(photo.width).toBe(photo.height);
      expect(photo.alt.length, ball.slug).toBeGreaterThan(20);
      expect(photo.caption.length, ball.slug).toBeGreaterThan(20);
      expect(photo.credit.license, ball.slug).toBeTruthy();
      expect(photo.credit.sourceUrl, ball.slug).toMatch(COMMONS);
    }
  });
});
