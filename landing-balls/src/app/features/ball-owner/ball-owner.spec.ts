import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BallOwner } from './ball-owner';

describe('BallOwner (ficha del sticker NFC)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BallOwner],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function render(mundial: string): HTMLElement {
    const fixture = TestBed.createComponent(BallOwner);
    fixture.componentRef.setInput('mundial', mundial);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('muestra el balón del año, con su historia y sus fichas', () => {
    const el = render('mundial-2014');
    expect(el.querySelector('h1')?.textContent).toContain('Brazuca');
    expect(el.querySelector('#historia')).not.toBeNull();
    expect(el.querySelector('#specs-title')).not.toBeNull();
    expect(el.querySelector('#worldcup-title')).not.toBeNull();
  });

  it('destaca el Mundial en la cabecera, sin la etiqueta "Tu réplica"', () => {
    const el = render('mundial-2014');
    expect(el.querySelector('.edition')?.textContent).toContain('Brasil 2014');
    expect(el.querySelector('app-owner-hero')?.textContent).not.toContain('Tu réplica');
  });

  it('no muestra precios ni opciones de compra', () => {
    const el = render('mundial-2014');
    expect(el.textContent).not.toMatch(/\$\s?\d/);
    expect(el.querySelector('a[href^="https://wa.me/"]')).toBeNull();
    expect(el.querySelector('app-presentation-picker')).toBeNull();
  });

  it('enlaza los otros Mundiales a sus fichas del dueño y marca el actual', () => {
    const el = render('mundial-2014');
    const links = [...el.querySelectorAll<HTMLAnchorElement>('.journey__list a')];
    expect(links.length).toBe(23);
    expect(
      links.every((a) => /^\/detail\/mundial-\d{4}\/info$/.test(a.getAttribute('href') ?? '')),
    ).toBe(true);
    expect(el.querySelector('.journey__list [aria-current="page"]')?.textContent).toContain('2014');
    const timeline = [...el.querySelectorAll<HTMLAnchorElement>('app-timeline-nav a')].map((a) =>
      a.getAttribute('href'),
    );
    expect(timeline).toEqual(['/detail/mundial-2010/info', '/detail/mundial-2018/info']);
  });

  it('responde "no encontrado" con un Mundial que no existe', () => {
    expect(render('mundial-2015').querySelector('app-not-found')).not.toBeNull();
    expect(render('brasil-2014-brazuca').querySelector('app-not-found')).not.toBeNull();
  });
});
