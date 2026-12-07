import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Ball } from '../../../core/models/ball.model';
import { ModelLoader, ModelViewer } from '../model-viewer/model-viewer';
import { buildCollection } from './collection-model';

/**
 * Colección completa en su caja de colección de madera, en 3D e interactiva.
 * Solo se renderiza en el navegador: úsalo dentro de `@defer`.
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
      [hoverTilt]="0.08"
      [float]="0"
      [shadowOpacity]="0.55"
      [maxZoom]="3"
      [label]="label()"
      (modelLoaded)="ready.emit()"
      (loadFailed)="failed.emit()"
    />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class Collection3d {
  readonly balls = input.required<readonly Ball[]>();

  /** Se emite cuando el modelo 3D ya está en pantalla. */
  readonly ready = output<void>();
  /** Se emite si el 3D no está disponible (sin WebGL o error de carga). */
  readonly failed = output<void>();

  protected readonly label = computed(
    () =>
      `Caja de colección de madera con los ${this.balls().length} balones de los Mundiales y el balón de obsequio, en 3D. Arrastra para girarla.`,
  );

  protected readonly loader = computed<ModelLoader>(() => {
    const balls = this.balls();
    return (renderer) => buildCollection(balls, renderer);
  });
}
