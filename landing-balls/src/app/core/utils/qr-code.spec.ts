import { absoluteUrl } from '../seo/seo';
import { encodeQr, formatBits } from './qr-code';

describe('encodeQr', () => {
  const url = 'https://mundball.co/detail/mundial-2014/info';

  it('elige la versión más pequeña que cabe (URL de la ficha → versión 4, 33 × 33)', () => {
    expect(encodeQr('hola').length).toBe(21);
    const matrix = encodeQr(url);
    expect(matrix.length).toBe(33);
    expect(matrix.every((row) => row.length === 33)).toBe(true);
  });

  it('dibuja los tres patrones de posición con su separador', () => {
    const m = encodeQr(url);
    const n = m.length;
    for (const [x0, y0] of [
      [0, 0],
      [n - 7, 0],
      [0, n - 7],
    ]) {
      // Borde oscuro, anillo claro y centro oscuro de 3 × 3.
      expect(m[y0][x0]).toBe(true);
      expect(m[y0 + 1][x0 + 1]).toBe(false);
      expect(m[y0 + 3][x0 + 3]).toBe(true);
    }
    expect(m[7][7]).toBe(false); // separador
    expect(m[n - 8][8]).toBe(true); // módulo oscuro fijo
  });

  it('calcula la información de formato de la norma (nivel M, máscara 0)', () => {
    expect(formatBits(0)).toBe(0b101010000010010);
  });

  it('con corrección Q usa la tabla y el formato de ese nivel', () => {
    expect(encodeQr(url, 'Q').length).toBe(33);
    expect(encodeQr(url, 'Q')).not.toEqual(encodeQr(url, 'M'));
    expect(formatBits(0, 'Q')).toBe(0b011010101011111);
  });

  it('es determinista y distingue textos distintos', () => {
    expect(encodeQr(url)).toEqual(encodeQr(url));
    expect(encodeQr(url)).not.toEqual(encodeQr(url.replace('2014', '2018')));
  });

  it('la URL real del sticker (dominio de site.config) cabe con corrección Q', () => {
    const size = encodeQr(absoluteUrl('/detail/mundial-2014/info'), 'Q').length;
    expect(size).toBeLessThanOrEqual(41); // versión 6 como máximo
  });

  it('rechaza textos que no caben en la versión 6', () => {
    expect(() => encodeQr('x'.repeat(200))).toThrow();
  });
});
