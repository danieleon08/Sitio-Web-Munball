import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BALLS } from '../../../../core/data/balls.data';
import { DetailHero } from './detail-hero';

describe('DetailHero (cabecera de la ficha de compra)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetailHero],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('abre con la caja de acrílico seleccionada y su precio', () => {
    const fixture = TestBed.createComponent(DetailHero);
    fixture.componentRef.setInput('ball', BALLS[0]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const checked = el.querySelector<HTMLInputElement>('input[type="radio"]:checked');
    expect(checked?.value).toBe('acrilico');
    expect(el.querySelector('.price__value')?.textContent).toContain('55.000');
  });

  it('mientras carga el 3D muestra el indicador con la foto del balón, no la ilustración', () => {
    const fixture = TestBed.createComponent(DetailHero);
    fixture.componentRef.setInput('ball', BALLS[0]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;

    const loader = el.querySelector('app-ball-loader');
    expect(loader?.getAttribute('role')).toBe('status');
    expect(loader?.querySelector('img')?.getAttribute('src')).toBe(
      `/balls/${BALLS[0].slug}-384.webp`,
    );
    expect(el.querySelector('app-collector-box')).toBeNull();
  });
});
