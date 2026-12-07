import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { LOWEST_PRICE } from '../../../../core/config/presentations';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { BallArt } from '../../../../shared/ui/ball-art/ball-art';
import { Icon } from '../../../../shared/ui/icon/icon';

/** Banda del home que lleva a la página de regalos. */
@Component({
  selector: 'app-gift-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, Icon, CopPipe],
  template: `
    <section class="section band" aria-labelledby="regalo-title">
      <div class="container inner">
        <div class="balls" aria-hidden="true">
          @for (ball of balls; track ball.slug) {
            <app-ball-art class="ball" [ball]="ball" />
          }
        </div>
        <div class="copy">
          <p class="eyebrow">¿Es para regalo?</p>
          <h2 id="regalo-title" class="title">El regalo para el hincha que ya lo tiene todo</h2>
          <p class="text">
            Regala el balón del primer Mundial que vio, el de la final que nunca olvida o el de su
            año de nacimiento. Desde {{ price | cop }}, en caja plástica o de acrílico.
          </p>
          <a class="btn btn--dark" routerLink="/regalos-para-hinchas">
            Ideas de regalo
            <app-icon name="arrow-right" [size]="18" />
          </a>
        </div>
      </div>
    </section>
  `,
  styles: `
    .band {
      background: var(--card);
      --focus-ring: var(--ink);
    }
    .inner {
      display: grid;
      gap: 2.5rem;
      align-items: center;
    }
    @media (min-width: 900px) {
      .inner {
        grid-template-columns: 0.9fr 1.1fr;
      }
    }
    .balls {
      display: flex;
      justify-content: center;
    }
    .ball {
      inline-size: clamp(5.5rem, 4rem + 6vw, 9rem);
      margin-inline: -0.9rem;
      filter: drop-shadow(0 14px 14px color-mix(in srgb, var(--pitch-950) 30%, transparent));
    }
    .ball:nth-child(2) {
      translate: 0 -18%;
      z-index: 1;
    }
    .copy {
      display: grid;
      gap: 1rem;
      justify-items: start;
    }
    .eyebrow {
      color: var(--ink);
    }
    .title {
      font-size: var(--step-4);
      text-transform: uppercase;
    }
    .text {
      max-inline-size: 34rem;
      font-size: var(--step-1);
      line-height: 1.5;
    }
  `,
})
export class GiftBand {
  private readonly catalog = inject(BallCatalog);
  protected readonly price = LOWEST_PRICE;
  protected readonly balls = ['mexico-1986-azteca', 'brasil-2014-brazuca', 'mexico-1970-telstar']
    .map((slug) => this.catalog.bySlug(slug))
    .filter((ball) => ball !== undefined);
}
