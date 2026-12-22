import { moduleCorners } from './stickers';

describe('QR de marca de las cajas', () => {
  it('un módulo suelto es una hoja y uno rodeado queda recto', () => {
    const [topLeft, topRight, bottomRight, bottomLeft] = moduleCorners(false, false, false, false);
    expect(topLeft).toBe(bottomRight);
    expect(topRight).toBe(bottomLeft);
    expect(topRight).toBeGreaterThan(topLeft);
    expect(moduleCorners(true, true, true, true)).toEqual([0, 0, 0, 0]);
  });

  it('solo se redondean las esquinas sin vecinos y las curvas caben en el módulo', () => {
    for (let mask = 0; mask < 16; mask++) {
      const [up, right, down, left] = [1, 2, 4, 8].map((bit) => (mask & bit) > 0);
      const corners = moduleCorners(up, right, down, left);
      const touching = [up || left, up || right, down || right, down || left];
      corners.forEach((radius, i) => {
        if (touching[i]) expect(radius, `vecinos ${mask}`).toBe(0);
        expect(radius + corners[(i + 1) % 4], `vecinos ${mask}`).toBeLessThanOrEqual(1);
      });
    }
  });
});
