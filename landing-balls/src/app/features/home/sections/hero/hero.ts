import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BallCatalog, ballPath } from '../../../../core/services/ball-catalog';
import { WhatsApp } from '../../../../core/services/whatsapp';
import { BallArt } from '../../../../shared/ui/ball-art/ball-art';
import { Icon } from '../../../../shared/ui/icon/icon';

const AUTOPLAY_MS = 3800;
/** Balón con el que abre el hero: el Telstar de 1970, el más reconocible. */
const START_SLUG = 'mexico-1970-telstar';

/**
 * Hero con la línea de tiempo de los 23 balones.
 * El recorrido automático se detiene cuando el usuario interactúa (foco, puntero, clic),
 * cuando el hero sale de pantalla, cuando la pestaña se oculta o si pidió menos movimiento.
 */
@Component({
  selector: 'app-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, Icon],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class Hero {
  private readonly catalog = inject(BallCatalog);
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly rail = viewChild.required<ElementRef<HTMLElement>>('rail');

  protected readonly balls = this.catalog.all;
  protected readonly ballPath = ballPath;
  protected readonly orderLink = inject(WhatsApp).general();
  protected readonly index = signal(
    Math.max(
      0,
      this.balls.findIndex((ball) => ball.slug === START_SLUG),
    ),
  );
  protected readonly current = computed(() => this.balls[this.index()]);
  /** Lista de un solo elemento: al cambiar el balón se recrea la ilustración y se anima. */
  protected readonly stage = computed(() => [this.current()]);
  protected readonly edition = computed(() =>
    String(this.current().worldCup.edition).padStart(2, '0'),
  );
  /** Recorrido automático en marcha (lo que el usuario controla con el botón). */
  protected readonly playing = signal(false);
  /** Pausado por el usuario: interacciones posteriores no lo reanudan. */
  private userPaused = false;
  private visible = true;

  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) this.userPaused = true;
      else this.play();
      this.scrollRailTo(this.index());

      const observer = new IntersectionObserver(([entry]) => {
        this.visible = entry.isIntersecting;
        this.syncTimer();
      });
      observer.observe(this.host.nativeElement);
      const onVisibility = () => this.syncTimer();
      this.document.addEventListener('visibilitychange', onVisibility);
      destroyRef.onDestroy(() => {
        observer.disconnect();
        this.document.removeEventListener('visibilitychange', onVisibility);
      });
    });
    destroyRef.onDestroy(() => this.clearTimer());
  }

  protected select(index: number): void {
    this.pause();
    this.goTo(index);
  }

  protected step(delta: number): void {
    this.select((this.index() + delta + this.balls.length) % this.balls.length);
  }

  protected togglePlay(): void {
    if (this.playing()) this.pause();
    else {
      this.userPaused = false;
      this.play();
    }
  }

  /** Foco o puntero dentro del hero: se detiene para que nada cambie bajo el usuario. */
  protected onInteract(): void {
    if (this.playing()) this.pause();
  }

  /** Flechas izquierda/derecha sobre la línea de tiempo. */
  protected onRailKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      this.step(event.key === 'ArrowRight' ? 1 : -1);
      const buttons = this.rail().nativeElement.querySelectorAll<HTMLButtonElement>('button');
      buttons[this.index()]?.focus();
    }
  }

  private goTo(index: number): void {
    this.index.set(index);
    this.scrollRailTo(index);
  }

  private play(): void {
    this.playing.set(true);
    this.syncTimer();
  }

  private pause(): void {
    this.userPaused = true;
    this.playing.set(false);
    this.clearTimer();
  }

  /** Solo corre el intervalo si está en marcha, visible y con la pestaña activa. */
  private syncTimer(): void {
    const shouldRun = this.playing() && this.visible && !this.document.hidden && !this.userPaused;
    if (shouldRun && !this.timer) {
      this.timer = setInterval(
        () => this.goTo((this.index() + 1) % this.balls.length),
        AUTOPLAY_MS,
      );
    } else if (!shouldRun) {
      this.clearTimer();
    }
  }

  private clearTimer(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = undefined;
  }

  /** Centra el año activo dentro de la línea de tiempo sin mover la página. */
  private scrollRailTo(index: number): void {
    const rail = this.rail().nativeElement;
    if (rail.scrollWidth <= rail.clientWidth) return;
    const item = rail.children[index] as HTMLElement | undefined;
    if (!item) return;
    const left = item.offsetLeft - rail.clientWidth / 2 + item.offsetWidth / 2;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    rail.scrollTo({ left, behavior: reduced ? 'auto' : 'smooth' });
  }
}
