import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Ball } from '../../../../core/models/ball.model';
import { ballPath, ownerPath } from '../../../../core/services/ball-catalog';
import { BallArt } from '../../../../shared/ui/ball-art/ball-art';
import { Icon } from '../../../../shared/ui/icon/icon';

/** Navegación al balón del Mundial anterior y del siguiente. */
@Component({
  selector: 'app-timeline-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, Icon],
  template: `
    <nav class="nav" aria-label="Otros Mundiales">
      @if (prev(); as ball) {
        <a class="item item--prev" [routerLink]="link(ball)">
          <app-icon name="arrow-left" />
          <app-ball-art class="ball" [ball]="ball" />
          <span class="text">
            <span class="label">Mundial anterior · {{ ball.worldCup.year }}</span>
            <span class="name">{{ ball.name }}</span>
          </span>
        </a>
      }
      @if (next(); as ball) {
        <a class="item item--next" [routerLink]="link(ball)">
          <span class="text">
            <span class="label">Mundial siguiente · {{ ball.worldCup.year }}</span>
            <span class="name">{{ ball.name }}</span>
          </span>
          <app-ball-art class="ball" [ball]="ball" />
          <app-icon name="arrow-right" />
        </a>
      }
    </nav>
  `,
  styles: `
    .nav {
      display: grid;
      gap: 1rem;
    }
    @media (min-width: 768px) {
      .nav {
        grid-template-columns: 1fr 1fr;
      }
    }
    .item {
      display: flex;
      align-items: center;
      gap: 1rem;
      min-block-size: 96px;
      padding: 1rem 1.25rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-m);
      background: var(--white);
      text-decoration: none;
      transition:
        border-color var(--dur-fast) ease,
        box-shadow var(--dur) var(--ease-out);
    }
    .item:hover {
      border-color: var(--ink);
      box-shadow: var(--shadow-1);
    }
    .item--next {
      justify-content: flex-end;
      text-align: end;
    }
    @media (min-width: 768px) {
      .item--next {
        grid-column: 2;
      }
    }
    .ball {
      inline-size: 56px;
      flex-shrink: 0;
    }
    .text {
      display: grid;
      gap: 0.15rem;
    }
    .label {
      font-family: var(--font-mono);
      font-size: var(--step--1);
      color: var(--gold-deep);
    }
    .name {
      font-family: var(--font-display);
      font-size: var(--step-2);
      font-weight: 800;
      line-height: 1;
      text-transform: uppercase;
    }
  `,
})
export class TimelineNav {
  readonly prev = input<Ball>();
  readonly next = input<Ball>();
  /** `shop`: fichas de compra (/detail/mundial-2014). `owner`: fichas del dueño (/detail/mundial-2014/info). */
  readonly mode = input<'shop' | 'owner'>('shop');

  protected link(ball: Ball): string {
    return this.mode() === 'owner' ? ownerPath(ball) : ballPath(ball);
  }
}
