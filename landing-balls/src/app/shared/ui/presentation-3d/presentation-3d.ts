import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PresentationId, presentationById } from '../../../core/config/presentations';
import { Ball } from '../../../core/models/ball.model';
import { ModelLoader, ModelViewer } from '../model-viewer/model-viewer';
import { buildPresentation } from './presentation-model';

/**
 * Balón en su presentación (caja plástica o de acrílico), en 3D e interactivo.
 * Solo se renderiza en el navegador: úsalo dentro de `@defer` y deja la ilustración SVG
 * (`app-collector-box`) como respaldo hasta que emita `ready`.
 */
@Component({
  selector: 'app-presentation-3d',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ModelViewer],
  template: `
    <app-model-viewer
      [loader]="loader()"
      width="100%"
      height="100%"
      environment="studio"
      [environmentIntensity]="1.05"
      [exposure]="1.05"
      [fit]="fit()"
      [startAngle]="startAngle()"
      [tilt]="tilt()"
      [autoRotateSpeed]="0.35"
      [float]="0.18"
      [shadowOpacity]="0.5"
      [maxZoom]="2.4"
      [label]="alt()"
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
export class Presentation3d {
  readonly ball = input.required<Ball>();
  readonly variant = input<PresentationId>('plastico');
  /** Ajuste del encuadre: la caja de acrílico se ve un poco más grande, como el producto real. */
  readonly scale = input(1);

  /** Se emite cuando el modelo 3D ya está en pantalla. */
  readonly ready = output<void>();
  /** Se emite si el 3D no está disponible (sin WebGL o error de carga). */
  readonly failed = output<void>();

  protected readonly startAngle = computed(() => (this.variant() === 'acrilico' ? -22 : -28));

  /** El acrílico se inclina un poco más hacia el frente para que se vea la tapa, con el QR y el NFC. */
  protected readonly tilt = computed(() => (this.variant() === 'acrilico' ? 18 : 14));

  protected readonly fit = computed(
    () => (this.variant() === 'acrilico' ? 0.86 : 0.72) * this.scale(),
  );

  protected readonly loader = computed<ModelLoader>(() => {
    const ball = this.ball();
    const variant = this.variant();
    return (renderer) => buildPresentation(ball, variant, renderer);
  });

  protected readonly alt = computed(() => {
    const { name, worldCup } = this.ball();
    return `Réplica del balón ${name} (${worldCup.host} ${worldCup.year}) en ${presentationById(this.variant()).name.toLowerCase()}, en 3D. Arrastra para girarla.`;
  });
}
