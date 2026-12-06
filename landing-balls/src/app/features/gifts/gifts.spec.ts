import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Gifts } from './gifts';

describe('Gifts', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Gifts],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  async function typeYear(value: string) {
    const fixture = TestBed.createComponent(Gifts);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector<HTMLInputElement>('#birth-year')!;
    input.value = value;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    return el;
  }

  it('sugiere el primer Mundial de su vida y el primero que recuerda', async () => {
    const el = await typeYear('1978');
    const names = [...el.querySelectorAll('.finder__result .title__link')].map((a) => a.textContent?.trim());
    expect(names).toEqual(['Tango', 'Azteca']);
  });

  it('no muestra error mientras escribe y sí con un año fuera de rango', async () => {
    expect((await typeYear('19')).querySelector('.finder__error')).toBeNull();
    expect((await typeYear('2099')).querySelector('.finder__error')?.textContent).toContain('1900');
  });
});
