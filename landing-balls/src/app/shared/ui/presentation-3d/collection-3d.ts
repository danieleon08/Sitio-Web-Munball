import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { Router } from '@angular/router';
import { Ball } from '../../../core/models/ball.model';
import { ownerPath } from '../../../core/services/ball-catalog';
import { ModelItemPick, ModelLoader, ModelViewer } from '../model-viewer/model-viewer';
import { COLLECTION_COLUMNS, buildCollection } from './collection-model';

/**
 * Colección completa en su caja de colección de madera, en 3D e interactiva.
 * Solo se renderiza en el navegador: úsalo dentro de `@defer`.
 *
 * Cada balón se puede destacar (sale un poco de su casilla) y abrir su ficha del dueño
 * (`/detail/:mundial/info`):
 * - Ratón: pasar por encima destaca; clic abre la ficha.
 * - Toque: el primer toque destaca; el segundo, sobre el mismo balón, abre la ficha.
 * - Teclado: con el foco en el visor, las flechas recorren los balones, Inicio y Fin van al primero
 *   y al último, y Enter o Espacio abren la ficha.
 * El balón destacado se emite en `activeChange` para mostrar su nombre y un enlace a la ficha.
 */
@Component({
  selector: 'app-collection-3d',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModelViewer],
  template: `
    <app-model-viewer
      [loader]="loader()"
      width="100%"
      height="100%"
      environment="studio"
      [environmentIntensity]="1.1"
      [exposure]="1.05"
      [fit]="1.15"
      [startAngle]="-16"
      [tilt]="6"
      [autoRotate]="false"
      [turntable]="true"
      [hoverTilt]="0.05"
      [float]="0"
      [shadowOpacity]="0.55"
      [maxZoom]="3"
      [activeItem]="active()"
      (itemHover)="onHover($event)"
      (itemPick)="onPick($event)"
      (modelLoaded)="ready.emit()"
      (loadFailed)="failed.emit()"
    />
  `,
  styles: `
    :host {
      display: block;
      border-radius: inherit;
    }
    :host(:focus-visible) {
      outline: 3px solid var(--focus-ring);
      outline-offset: -3px;
    }
  `,
  host: {
    tabindex: '0',
    role: 'group',
    'aria-roledescription': 'visor 3D',
    '[attr.aria-label]': 'label()',
    '(keydown)': 'onKey($event)',
  },
})
export class Collection3d {
  private readonly router = inject(Router);

  readonly balls = input.required<readonly Ball[]>();

  /** Se emite cuando el modelo 3D ya está en pantalla. */
  readonly ready = output<void>();
  /** Se emite si el 3D no está disponible (sin WebGL o error de carga). */
  readonly failed = output<void>();
  /** Balón destacado (o ninguno). */
  readonly activeChange = output<Ball | null>();

  /** Slug del balón destacado. */
  protected readonly active = signal<string | null>(null);

  protected readonly label = computed(
    () =>
      `Caja de colección de madera con los ${this.balls().length} balones de los Mundiales y el balón de obsequio, en 3D. Arrastra para girarla. Pasa el cursor o toca un balón para destacarlo y ábrelo para ver su ficha; con el teclado, usa las flechas y Enter.`,
  );

  /** Posición de cada balón en la caja, por su slug. */
  private readonly indexBySlug = computed(
    () => new Map(this.balls().map((ball, index) => [ball.slug, index])),
  );

  protected readonly loader = computed<ModelLoader>(() => {
    const balls = this.balls();
    return (renderer) => buildCollection(balls, renderer);
  });

  protected onHover(id: string | null): void {
    this.setActive(id);
  }

  protected onPick({ id, pointerType }: ModelItemPick): void {
    // Con ratón o lápiz el destacado ya llegó con el hover: el clic abre la ficha.
    if (pointerType === 'mouse' || pointerType === 'pen') {
      if (id) this.open(id);
      return;
    }
    // Con el dedo, el primer toque destaca y el segundo abre.
    if (id && id === this.active()) this.open(id);
    else this.setActive(id);
  }

  protected onKey(event: KeyboardEvent): void {
    const balls = this.balls();
    if (!balls.length) return;
    const active = this.active();
    const current = active === null ? -1 : (this.indexBySlug().get(active) ?? -1);
    const last = balls.length - 1;
    let next: number | null = null;
    switch (event.key) {
      case 'ArrowRight':
        next = current < 0 ? 0 : Math.min(last, current + 1);
        break;
      case 'ArrowLeft':
        next = current < 0 ? 0 : Math.max(0, current - 1);
        break;
      case 'ArrowDown':
        next = current < 0 ? 0 : Math.min(last, current + COLLECTION_COLUMNS);
        break;
      case 'ArrowUp':
        next = current < 0 ? 0 : Math.max(0, current - COLLECTION_COLUMNS);
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = last;
        break;
      case 'Enter':
      case ' ':
        if (current >= 0) {
          event.preventDefault();
          this.open(balls[current].slug);
        }
        return;
      default:
        return;
    }
    event.preventDefault();
    this.setActive(balls[next].slug);
  }

  private setActive(id: string | null): void {
    if (id === this.active()) return;
    this.active.set(id);
    this.activeChange.emit(this.ballOf(id));
  }

  private open(id: string): void {
    const ball = this.ballOf(id);
    if (ball) void this.router.navigateByUrl(ownerPath(ball));
  }

  private ballOf(id: string | null): Ball | null {
    const index = id === null ? undefined : this.indexBySlug().get(id);
    return index === undefined ? null : this.balls()[index];
  }
}
