import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Ball } from '../../../../core/models/ball.model';
import { BallCatalog } from '../../../../core/services/ball-catalog';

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
  private readonly catalog = inject(BallCatalog);

  readonly ball = input.required<Ball>();

  protected readonly photo = computed(() => this.catalog.originalPhoto(this.ball().slug));
}
