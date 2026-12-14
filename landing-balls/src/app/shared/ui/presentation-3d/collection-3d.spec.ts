import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { BALLS } from '../../../core/data/balls.data';
import { Ball } from '../../../core/models/ball.model';
import { Collection3d } from './collection-3d';

describe('Collection3d (teclado)', () => {
  const balls = [...BALLS].sort((a, b) => a.worldCup.year - b.worldCup.year);

  async function setup() {
    await TestBed.configureTestingModule({
      imports: [Collection3d],
      providers: [provideRouter([])],
    }).compileComponents();
    const fixture = TestBed.createComponent(Collection3d);
    fixture.componentRef.setInput('balls', balls);
    const picked: (Ball | null)[] = [];
    fixture.componentInstance.activeChange.subscribe((ball) => picked.push(ball));
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    const press = (key: string) => {
      host.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
      fixture.detectChanges();
    };
    return { host, picked, press };
  }

  it('es enfocable y explica cómo usarlo', async () => {
    const { host } = await setup();
    expect(host.getAttribute('tabindex')).toBe('0');
    expect(host.getAttribute('aria-label')).toContain('flechas');
  });

  it('las flechas recorren los balones por filas de 6 y Enter abre la ficha del dueño', async () => {
    const { picked, press } = await setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);

    press('ArrowRight');
    expect(picked.at(-1)?.slug).toBe(balls[0].slug);
    press('ArrowDown');
    expect(picked.at(-1)?.slug).toBe(balls[6].slug);
    press('ArrowLeft');
    expect(picked.at(-1)?.slug).toBe(balls[5].slug);
    press('End');
    expect(picked.at(-1)?.slug).toBe(balls[balls.length - 1].slug);

    press('Enter');
    expect(navigate).toHaveBeenCalledWith(
      `/detail/mundial-${balls[balls.length - 1].worldCup.year}/info`,
    );
  });
});
