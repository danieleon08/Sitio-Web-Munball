import { TestBed } from '@angular/core/testing';
import { BallCatalog, ballPath, normalize, ownerLink, ownerPath } from './ball-catalog';

describe('BallCatalog', () => {
  let catalog: BallCatalog;

  beforeEach(() => {
    catalog = TestBed.inject(BallCatalog);
  });

  it('tiene un balón por cada Mundial, ordenados por año y con slugs únicos', () => {
    const years = catalog.all.map((ball) => ball.worldCup.year);
    expect(catalog.all.length).toBe(23);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(new Set(catalog.all.map((ball) => ball.slug)).size).toBe(23);
    catalog.all.forEach((ball, i) => expect(ball.worldCup.edition).toBe(i + 1));
  });

  it('busca por slug', () => {
    expect(catalog.bySlug('mexico-1970-telstar')?.name).toBe('Telstar');
    expect(catalog.bySlug('no-existe')).toBeUndefined();
  });

  it('encuentra las fichas por "mundial-año" y arma sus rutas', () => {
    const ball = catalog.byDetailKey('mundial-2014');
    expect(ball?.slug).toBe('brasil-2014-brazuca');
    expect(ballPath(ball!)).toBe('/detail/mundial-2014');
    expect(ownerPath(ball!)).toBe('/detail/mundial-2014/info');
    // El sticker NFC + QR del acrílico abre la ficha tal cual; el QR de la caja plástica la marca.
    expect(ownerLink(ball!, 'acrilico')).toBe('/detail/mundial-2014/info');
    expect(ownerLink(ball!, 'plastico')).toBe('/detail/mundial-2014/info?caja=plastico');
    expect(catalog.byDetailKey('mundial-2015')).toBeUndefined();
    expect(catalog.byDetailKey('2014')).toBeUndefined();
    catalog.all.forEach((item) =>
      expect(catalog.byDetailKey(ballPath(item).split('/').pop()!)).toBe(item),
    );
  });

  it('filtra por época', () => {
    const cuero = catalog.filter('cuero', '');
    expect(cuero.length).toBeGreaterThan(0);
    expect(cuero.every((ball) => ball.era === 'cuero')).toBe(true);
  });

  it('busca sin importar tildes ni mayúsculas, por año, sede o nombre', () => {
    expect(catalog.filter('todas', 'MEXICO').map((b) => b.worldCup.year)).toEqual([
      1970, 1986, 2026,
    ]);
    expect(catalog.filter('todas', '2014')[0]?.name).toBe('Brazuca');
    expect(catalog.filter('todas', 'tango').length).toBeGreaterThanOrEqual(2);
    expect(catalog.filter('todas', 'balón inexistente')).toEqual([]);
  });

  it('combina época y texto', () => {
    expect(catalog.filter('cuero', 'telstar')).toEqual([]);
  });

  it('devuelve el balón anterior y el siguiente', () => {
    const { prev, next } = catalog.neighbors('mexico-1970-telstar');
    expect(prev?.worldCup.year).toBe(1966);
    expect(next?.worldCup.year).toBe(1974);
    expect(catalog.neighbors(catalog.all[0].slug).prev).toBeUndefined();
  });

  it('normaliza texto', () => {
    expect(normalize('  Ñandú MÉXICO ')).toBe('nandu mexico');
  });
});
