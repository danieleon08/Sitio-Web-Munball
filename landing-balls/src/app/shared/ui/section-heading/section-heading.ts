import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Encabezado estándar de sección: etiqueta, título (h2) y bajada opcional.
 * El `headingId` permite enlazar la sección con `aria-labelledby`.
 */
@Component({
  selector: 'app-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="eyebrow">{{ eyebrow() }}</p>
    <h2 class="title" [id]="headingId()">{{ heading() }}</h2>
    <div class="intro"><ng-content /></div>
  `,
  styles: `
    :host {
      display: grid;
      gap: 1rem;
      max-inline-size: 44rem;
    }
    :host(.center) {
      margin-inline: auto;
      text-align: center;
      justify-items: center;
    }
    .title {
      font-size: var(--step-4);
      text-transform: uppercase;
    }
    .intro:empty {
      display: none;
    }
    .intro {
      font-size: var(--step-1);
      line-height: 1.5;
      color: var(--heading-intro, var(--ink-muted));
      max-inline-size: 38rem;
    }
  `,
})
export class SectionHeading {
  readonly eyebrow = input.required<string>();
  readonly heading = input.required<string>();
  readonly headingId = input.required<string>();
}
