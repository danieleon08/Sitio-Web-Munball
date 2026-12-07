import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { BRAND_COLORS } from '../../../../core/config/brand';
import { FACT_MEDIA } from '../../../../core/data/fact-media.data';
import { Ball, BallFact } from '../../../../core/models/ball.model';
import { Icon } from '../../../../shared/ui/icon/icon';
import { ArcStrip } from './arc-strip';

/** Scroll extra por cada dato, en alturas de pantalla, mientras la sección está fijada. */
const SCROLL_PER_FACT = 0.8;

/**
 * Datos curiosos del balón en una tira de fotos en WebGL que se curva al moverse.
 *
 * - En el servidor, sin WebGL2 o con movimiento reducido: una fila de tarjetas en HTML que se
 *   desliza de lado (también es lo que leen buscadores y lectores de pantalla).
 * - En el navegador: la sección se queda fija mientras se baja y el scroll recorre los datos;
 *   también se puede arrastrar y usar los botones anterior / siguiente.
 */
@Component({
  selector: 'app-fact-gallery',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  templateUrl: './fact-gallery.html',
  styleUrl: './fact-gallery.css',
})
export class FactGallery {
  private readonly document = inject(DOCUMENT);

  readonly ball = input.required<Ball>();

  protected readonly facts = computed(() => factsOf(this.ball()));
  /** La tira en WebGL está activa (si no, se ve la fila de tarjetas en HTML). */
  protected readonly live = signal(false);
  /** Las fotos ya cargaron y la tira está en pantalla. */
  protected readonly ready = signal(false);
  /** Dato más cercano al centro. */
  protected readonly index = signal(0);
  /** Alto extra de la sección fijada (en svh). */
  protected readonly pinLength = computed(
    () => `${100 + Math.max(0, this.facts().length - 1) * SCROLL_PER_FACT * 100}svh`,
  );

  private readonly track = viewChild.required<ElementRef<HTMLElement>>('track');
  private readonly pane = viewChild.required<ElementRef<HTMLElement>>('pane');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private strip: ArcStrip | null = null;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const cleanup = this.start();
      destroyRef.onDestroy(() => {
        cleanup?.();
        this.strip?.destroy();
        this.strip = null;
      });
    });
  }

  protected step(delta: number): void {
    this.strip?.step(delta);
  }

  /** Activa la tira si el navegador puede y el visitante no pidió menos movimiento. */
  private start(): (() => void) | undefined {
    const view = this.document.defaultView;
    const count = this.facts().length;
    if (!view || count < 2) return;
    if (typeof view.matchMedia !== 'function' || typeof view.IntersectionObserver !== 'function') {
      return;
    }
    if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = this.canvas().nativeElement;
    if (!canvas.getContext('webgl2')) return;

    this.live.set(true);
    const track = this.track().nativeElement;

    // Recorrido: cada dato se queda un rato quieto en el centro antes de pasar al siguiente.
    const sync = () => {
      if (!this.strip) return;
      const rect = track.getBoundingClientRect();
      const total = rect.height - view.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const segment = progress * (count - 1);
      const whole = Math.min(count - 2, Math.floor(segment));
      const part = segment - whole;
      const eased = smoothstep(0.2, 0.8, part);
      this.strip.setScroll(whole + eased);
    };

    // La tira (y la descarga de las fotos) arranca cuando la sección está cerca.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || this.strip) return;
        io.disconnect();
        this.strip = ArcStrip.create(this.pane().nativeElement, canvas, {
          items: this.facts().map((fact) => ({
            image: fact.image.src,
            title: fact.title,
            caption: fact.text,
          })),
          accent: cssVar(view, '--card', BRAND_COLORS.gold),
          ink: cssVar(view, '--on-dark', BRAND_COLORS.chalk),
          titleFont: cssVar(view, '--font-display', 'sans-serif'),
          captionFont: cssVar(view, '--font-body', 'sans-serif'),
          onIndex: (index) => this.index.set(index),
          onReady: () => this.ready.set(true),
        });
        if (!this.strip) {
          this.live.set(false);
          return;
        }
        sync();
      },
      { rootMargin: '50% 0px' },
    );
    io.observe(track);

    view.addEventListener('scroll', sync, { passive: true });
    view.addEventListener('resize', sync);
    return () => {
      io.disconnect();
      view.removeEventListener('scroll', sync);
      view.removeEventListener('resize', sync);
    };
  }
}

/**
 * Datos curiosos del balón con su título y su foto (los que no tengan foto se omiten).
 * Vive aquí y no en `BallCatalog` para que las fotos y créditos solo viajen con la ficha.
 */
export function factsOf(ball: Ball): BallFact[] {
  const media = FACT_MEDIA[ball.slug] ?? [];
  return ball.facts.flatMap((text, index) => (media[index] ? [{ ...media[index], text }] : []));
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function cssVar(view: Window, name: string, fallback: string): string {
  return (
    view.getComputedStyle(view.document.documentElement).getPropertyValue(name).trim() || fallback
  );
}
