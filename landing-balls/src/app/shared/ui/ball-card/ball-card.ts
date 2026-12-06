import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LOWEST_PRICE } from '../../../core/config/presentations';
import { Ball } from '../../../core/models/ball.model';
import { ballPath } from '../../../core/services/ball-catalog';
import { WhatsApp } from '../../../core/services/whatsapp';
import { CopPipe } from '../../pipes/cop.pipe';
import { BallArt } from '../ball-art/ball-art';
import { Icon } from '../icon/icon';

/**
 * Tarjeta del catálogo, con estética de casilla de álbum: número de edición,
 * año de fondo y el balón al centro. Toda la tarjeta enlaza a la ficha del balón.
 */
@Component({
  selector: 'app-ball-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, Icon, CopPipe],
  templateUrl: './ball-card.html',
  styleUrl: './ball-card.css',
})
export class BallCard {
  private readonly whatsapp = inject(WhatsApp);

  readonly ball = input.required<Ball>();

  protected readonly path = computed(() => ballPath(this.ball()));
  protected readonly edition = computed(() =>
    String(this.ball().worldCup.edition).padStart(2, '0'),
  );
  /** Precio de la presentación más económica (todos los balones cuestan igual). */
  protected readonly fromPrice = LOWEST_PRICE;
  protected readonly orderLink = computed(() => this.whatsapp.forBall(this.ball()));
}
