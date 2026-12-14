import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Catalog, SSR_PAGE_SIZE, pageItems } from './catalog';

describe('Catalog', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Catalog],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function render() {
    const fixture = TestBed.createComponent(Catalog);
    fixture.detectChanges();
    return { fixture, el: fixture.nativeElement as HTMLElement };
  }

  const cards = (el: HTMLElement) => el.querySelectorAll('.grid app-ball-card');
  const next = (el: HTMLElement) => el.querySelector<HTMLButtonElement>('.pager__step--next')!;

  it('los botones Anterior y Siguiente tienen nombre aunque en móvil solo muestren la flecha', () => {
    const { el } = render();
    const steps = [...el.querySelectorAll<HTMLButtonElement>('.pager__step')];
    expect(steps.map((step) => step.getAttribute('aria-label'))).toEqual([
      'Página anterior',
      'Página siguiente',
    ]);
  });

  it('pagina los 23 balones (8 por página sin medir la pantalla)', async () => {
    const { fixture, el } = render();
    expect(cards(el).length).toBe(SSR_PAGE_SIZE);
    expect(el.querySelector('.count')?.textContent).toContain('Mostrando 1–8 de 23');
    expect(el.querySelectorAll('.pager__num').length).toBe(3);
    expect(el.querySelector('.pager__num[aria-current="page"]')?.textContent).toContain('1');

    next(el).click();
    await fixture.whenStable();
    expect(el.querySelector('.count')?.textContent).toContain('Mostrando 9–16 de 23');

    el.querySelectorAll<HTMLButtonElement>('.pager__num')[2].click();
    await fixture.whenStable();
    expect(cards(el).length).toBe(23 - 2 * SSR_PAGE_SIZE);
    expect(next(el).getAttribute('aria-disabled')).toBe('true');

    // En la última página "Siguiente" no hace nada.
    next(el).click();
    await fixture.whenStable();
    expect(el.querySelector('.count')?.textContent).toContain('Mostrando 17–23 de 23');
  });

  it('filtra por época, vuelve a la primera página y oculta la paginación si sobra', async () => {
    const { fixture, el } = render();
    next(el).click();
    await fixture.whenStable();

    const chip = [...el.querySelectorAll<HTMLButtonElement>('.chip')].find((b) =>
      b.textContent?.includes('Era del cuero'),
    )!;
    chip.click();
    await fixture.whenStable();
    expect(chip.getAttribute('aria-pressed')).toBe('true');
    expect(cards(el).length).toBe(8);
    expect(el.querySelector('.pager')).toBeNull();
  });

  it('muestra un estado vacío útil y permite limpiar la búsqueda', async () => {
    const { fixture, el } = render();
    const input = el.querySelector<HTMLInputElement>('#catalog-search')!;
    input.value = 'zzz';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(el.querySelector('.empty')?.textContent).toContain('zzz');

    el.querySelector<HTMLButtonElement>('.empty button')!.click();
    await fixture.whenStable();
    expect(el.querySelector('.empty')).toBeNull();
    expect(cards(el).length).toBe(SSR_PAGE_SIZE);
  });

  it('ofrece las dos colecciones completas con su precio', () => {
    const { el } = render();
    const offers = el.querySelectorAll('.offer');
    expect(offers.length).toBe(2);
    expect(offers[0].textContent).toContain('349.500');
    expect(offers[0].textContent).toContain('Ver presentación de la colección');
    expect(offers[1].textContent).toContain('1.150.000');
  });
});

describe('pageItems', () => {
  it('muestra todas las páginas si son pocas', () => {
    expect(pageItems(0, 3)).toEqual([0, 1, 2]);
  });

  it('abrevia con puntos suspensivos alrededor de la página actual', () => {
    expect(pageItems(0, 10)).toEqual([0, 1, 2, 3, null, 9]);
    expect(pageItems(5, 10)).toEqual([0, null, 4, 5, 6, null, 9]);
    expect(pageItems(9, 10)).toEqual([0, null, 6, 7, 8, 9]);
  });
});
