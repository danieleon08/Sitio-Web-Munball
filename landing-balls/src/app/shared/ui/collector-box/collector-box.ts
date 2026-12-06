import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PresentationId, presentationById } from '../../../core/config/presentations';
import { Ball } from '../../../core/models/ball.model';
import { BallArt } from '../ball-art/ball-art';

/**
 * Ilustración de una presentación: el balón dentro de su caja.
 * - `plastico`: caja de plástico transparente, el balón apoyado en la base.
 * - `acrilico`: caja de acrílico un poco más grande, con soporte de plástico.
 * La caja es transparente y toma el color del texto de la sección (sirve en fondo claro u oscuro).
 */
@Component({
  selector: 'app-collector-box',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BallArt],
  templateUrl: './collector-box.html',
  styleUrl: './collector-box.css',
})
export class CollectorBox {
  readonly ball = input.required<Ball>();
  readonly variant = input<PresentationId>('plastico');
  /** Muestra la etiqueta con número, nombre y año debajo de la caja. */
  readonly showLabel = input(true);

  protected readonly edition = computed(() =>
    String(this.ball().worldCup.edition).padStart(2, '0'),
  );
  protected readonly alt = computed(() => {
    const { name, worldCup } = this.ball();
    return `Réplica del balón ${name} (${worldCup.host} ${worldCup.year}) en ${presentationById(this.variant()).name.toLowerCase()}`;
  });
}
