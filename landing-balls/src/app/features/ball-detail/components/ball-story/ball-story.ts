import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Ball } from '../../../../core/models/ball.model';

/** Historia del balón (los datos curiosos van aparte, en `FactGallery`). */
@Component({
  selector: 'app-ball-story',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ball-story.html',
  styleUrl: './ball-story.css',
})
export class BallStory {
  readonly ball = input.required<Ball>();
}
