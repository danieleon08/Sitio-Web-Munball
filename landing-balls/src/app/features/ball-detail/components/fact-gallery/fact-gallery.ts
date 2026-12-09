import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  inject,
  input,
  signal,
  untracked,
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
  /** El navegador puede mostrar la tira en WebGL (se decide una vez, al montar). */
  private readonly capable = signal(false);
  /** La tira no pudo crearse (sin contexto WebGL2): se queda la fila de tarjetas. */
  private readonly failed = signal(false);
  /** La tira en WebGL está activa (si no, se ve la fila de tarjetas en HTML). */
  protected readonly live = computed(
    () => this.capable() && !this.failed() && this.facts().length > 1,
  );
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
  /** La sección está cerca de la pantalla (la tira y sus fotos solo se cargan entonces). */
  private near = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const cleanup = this.start();
      destroyRef.onDestroy(() => {
        cleanup?.();
        this.teardown();
      });
    });

    // Al pasar a otro balón la ruta reutiliza este componente: la tira se rehace con los datos
    // y las fotos nuevas. El lienzo también es nuevo (ver la plantilla): `destroy()` libera el
    // contexto WebGL del anterior y ese lienzo ya no sirve.
    afterRenderEffect(() => {
      this.facts();
      this.canvas();
      untracked(() => {
        this.teardown();
        this.mount();
      });
    });
  }

  protected step(delta: number): void {
    this.strip?.step(delta);
  }

  /** Activa la tira si el navegador puede y el visitante no pidió menos movimiento. */
  private start(): (() => void) | undefined {
    const view = this.document.defaultView;
    if (!view) return;
    if (typeof view.matchMedia !== 'function' || typeof view.IntersectionObserver !== 'function') {
      return;
    }
    if (view.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!supportsWebGl2(this.document)) return;

    this.capable.set(true);
    const track = this.track().nativeElement;

    // La tira (y la descarga de las fotos) arranca cuando la sección está cerca.
    const io = new IntersectionObserver(
      ([entry]) => {
        this.near = entry.isIntersecting;
        this.mount();
      },
      { rootMargin: '50% 0px' },
    );
    io.observe(track);

    const sync = () => this.sync();
    view.addEventListener('scroll', sync, { passive: true });
    view.addEventListener('resize', sync);
    return () => {
      io.disconnect();
      view.removeEventListener('scroll', sync);
      view.removeEventListener('resize', sync);
    };
  }

  /** Crea la tira del balón actual si se puede y la sección está cerca. */
  private mount(): void {
    const view = this.document.defaultView;
    if (!view || this.strip || !this.near || !this.live()) return;
    this.strip = ArcStrip.create(this.pane().nativeElement, this.canvas().nativeElement, {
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
      this.failed.set(true);
      return;
    }
    this.sync();
  }

  /** Libera la tira actual (GPU, listeners y fotos) y vuelve al primer dato. */
  private teardown(): void {
    this.strip?.destroy();
    this.strip = null;
    this.ready.set(false);
    this.index.set(0);
  }

  /** Recorrido: cada dato se queda un rato quieto en el centro antes de pasar al siguiente. */
  private sync(): void {
    const view = this.document.defaultView;
    const count = this.facts().length;
    if (!this.strip || !view || count < 2) return;
    const rect = this.track().nativeElement.getBoundingClientRect();
    const total = rect.height - view.innerHeight;
    const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
    const segment = progress * (count - 1);
    const whole = Math.min(count - 2, Math.floor(segment));
    const part = segment - whole;
    this.strip.setScroll(whole + smoothstep(0.2, 0.8, part));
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

/** Prueba WebGL2 en un lienzo aparte y lo suelta enseguida. */
function supportsWebGl2(document: Document): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  gl?.getExtension('WEBGL_lose_context')?.loseContext();
  return !!gl;
}

function cssVar(view: Window, name: string, fallback: string): string {
  return (
    view.getComputedStyle(view.document.documentElement).getPropertyValue(name).trim() || fallback
  );
}
