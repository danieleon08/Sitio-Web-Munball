import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { BallSpec } from '../../../../core/models/ball.model';

/** Ficha de datos (término / valor) con título. Se usa para la ficha técnica y el Mundial. */
@Component({
  selector: 'app-spec-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sheet" [attr.aria-labelledby]="headingId()">
      <h2 class="sheet__title" [id]="headingId()">{{ heading() }}</h2>
      <dl class="sheet__list">
        @for (item of items(); track item.label) {
          <div class="sheet__row">
            <dt>{{ item.label }}</dt>
            <dd>{{ item.value }}</dd>
          </div>
        }
      </dl>
    </section>
  `,
  styles: `
    .sheet {
      padding: 1.5rem;
      border: 1px solid var(--line);
      border-radius: var(--radius-m);
      background: var(--white);
    }
    .sheet__title {
      margin-block-end: 1rem;
      font-size: var(--step-2);
      text-transform: uppercase;
    }
    .sheet__row {
      display: grid;
      gap: 0.15rem;
      padding-block: 0.75rem;
      border-block-start: 1px solid var(--line);
    }
    dt {
      font-family: var(--font-mono);
      font-size: var(--step--1);
      font-weight: 500;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--gold-deep);
    }
    dd {
      font-weight: 600;
    }
  `,
})
export class SpecSheet {
  readonly heading = input.required<string>();
  readonly headingId = input.required<string>();
  readonly items = input.required<BallSpec[]>();
}
