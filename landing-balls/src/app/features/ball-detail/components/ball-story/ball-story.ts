import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ORIGINAL_BALL_PHOTOS } from '../../../../core/data/original-photos.data';
import { Ball } from '../../../../core/models/ball.model';

/**
 * Historia del balón y, debajo, la foto del balón original de ese Mundial con su crédito.
 * Se usa en la ficha de compra y en la ficha del dueño (los datos curiosos van en `FactGallery`).
 */
@Component({
  selector: 'app-ball-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ball-story.html',
  styleUrl: './ball-story.css',
})
export class BallStory {
  readonly ball = input.required<Ball>();

  /** Las fotos se importan aquí (y no en `BallCatalog`) para que solo viajen con la ficha. */
  protected readonly photo = computed(() => ORIGINAL_BALL_PHOTOS[this.ball().slug]);
}
