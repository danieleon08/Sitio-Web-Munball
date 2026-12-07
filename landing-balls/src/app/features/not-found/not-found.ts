import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { BallCatalog } from '../../core/services/ball-catalog';
import { Seo } from '../../core/seo/seo';
import { BallArt } from '../../shared/ui/ball-art/ball-art';
import { Icon } from '../../shared/ui/icon/icon';

/** Página 404. También se usa dentro de la ficha cuando el balón no existe. */
@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, Icon],
  template: `
    <section class="nf on-dark" aria-labelledby="nf-title">
      <div class="container inner">
        <app-ball-art class="ball" [ball]="ball" />
        <p class="eyebrow">Error 404</p>
        <h1 id="nf-title" class="title">{{ heading() }}</h1>
        <p class="text">
          La página que buscas no existe o cambió de dirección. La colección completa sigue en la
          vitrina.
        </p>
        <a class="btn btn--primary" routerLink="/" fragment="catalogo">
          Ver la colección
          <app-icon name="arrow-right" [size]="18" />
        </a>
      </div>
    </section>
  `,
  styles: `
    .nf {
      min-block-size: 70dvh;
      display: grid;
      align-items: center;
      padding-block: var(--section-space);
    }
    .inner {
      display: grid;
      justify-items: center;
      gap: 1.25rem;
      text-align: center;
    }
    .ball {
      inline-size: 7rem;
      rotate: -20deg;
    }
    .title {
      font-size: var(--step-4);
      text-transform: uppercase;
    }
    .text {
      max-inline-size: 30rem;
      color: var(--on-dark-muted);
    }
  `,
})
export class NotFound {
  readonly heading = input('Este balón se fue a la tribuna');
  protected readonly ball = inject(BallCatalog).all[0];

  constructor() {
    inject(Seo).update({
      title: `Página no encontrada · ${SITE.name}`,
      description: `La página que buscas no existe. Explora la colección de balones mundialistas de ${SITE.name}.`,
      path: '/404',
      noindex: true,
    });
  }
}
