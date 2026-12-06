import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  DEFAULT_PRESENTATION,
  PresentationId,
  presentationById,
} from '../../../../core/config/presentations';
import { SITE } from '../../../../core/config/site.config';
import { Ball } from '../../../../core/models/ball.model';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { WhatsApp } from '../../../../core/services/whatsapp';
import { toRoman } from '../../../../core/utils/format';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { CollectorBox } from '../../../../shared/ui/collector-box/collector-box';
import { Icon } from '../../../../shared/ui/icon/icon';
import { PresentationPicker } from '../../../../shared/ui/presentation-picker/presentation-picker';
import { Presentation3d } from '../../../../shared/ui/presentation-3d/presentation-3d';

/** Cabecera de la ficha: ilustración, nombre, presentación, precio y compra. */
@Component({
  selector: 'app-detail-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CollectorBox, Icon, CopPipe, PresentationPicker, Presentation3d],
  templateUrl: './detail-hero.html',
  styleUrl: './detail-hero.css',
})
export class DetailHero {
  private readonly whatsapp = inject(WhatsApp);
  private readonly catalog = inject(BallCatalog);

  readonly ball = input.required<Ball>();

  protected readonly shipping = SITE.shipping;
  protected readonly ballSize = SITE.ballSize;
  protected readonly selected = signal<PresentationId>(DEFAULT_PRESENTATION);
  protected readonly presentation = computed(() => presentationById(this.selected()));
  /** El modelo 3D ya está en pantalla: se oculta la ilustración de respaldo. */
  protected readonly viewerReady = signal(false);
  protected readonly orderLink = computed(() =>
    this.whatsapp.forBall(this.ball(), this.presentation()),
  );
  protected readonly roman = computed(() => toRoman(this.ball().worldCup.edition));
  protected readonly era = computed(() => this.catalog.eraInfo(this.ball().era));
}
