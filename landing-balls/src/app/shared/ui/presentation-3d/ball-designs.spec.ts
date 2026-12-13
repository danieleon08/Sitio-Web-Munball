import { BALLS } from '../../../core/data/balls.data';
import { GIFT_BALL_DESIGN, designFor } from './ball-designs';

/** Marcas vigentes que no se reproducen en los balones (ver AGENTS.md, notas del cliente). */
const TRADEMARKS = /adidas|fifa|slazenger|nike/i;
/** Textos impresos por balón que admite el shader (MAX_DECALS en ball-model.ts). */
const MAX_DECALS = 8;

describe('Diseño de los balones 3D', () => {
  const designs = [
    ...BALLS.map((ball) => ({ slug: ball.slug, design: designFor(ball) })),
    {
      slug: 'obsequio',
      design: GIFT_BALL_DESIGN,
    },
  ];

  it('ningún balón lleva el nombre o logo de una marca vigente', () => {
    for (const { slug, design } of designs) {
      for (const decal of design.decals) {
        expect(decal.text ?? '', slug).not.toMatch(TRADEMARKS);
      }
    }
  });

  it('cada balón cabe en el atlas de textos y sus colores son hexadecimales', () => {
    const hex = /^#[0-9a-f]{6}$/i;
    for (const { slug, design } of designs) {
      expect(design.decals.length, slug).toBeLessThanOrEqual(MAX_DECALS);
      for (const color of [design.base, design.seam, ...design.colors]) {
        expect(color, slug).toMatch(hex);
      }
      for (const decal of design.decals) {
        expect(decal.color, slug).toMatch(hex);
        expect(decal.width, slug).toBeGreaterThan(0);
        if (decal.opacity !== undefined) {
          expect(decal.opacity, slug).toBeGreaterThan(0);
          expect(decal.opacity, slug).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('la orientación calcada de la foto trae las dos direcciones', () => {
    for (const { slug, design } of designs) {
      const orient = design.orient;
      if (!orient) continue;
      expect(Boolean(orient.at) === Boolean(orient.toward), slug).toBe(true);
    }
  });
});
