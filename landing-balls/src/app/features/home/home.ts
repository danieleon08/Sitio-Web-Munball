import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BallCatalog } from '../../core/services/ball-catalog';
import { HOME_META } from '../../core/seo/page-meta';
import {
  ballListSchema,
  collectionSchema,
  faqSchema,
  storeSchema,
  websiteSchema,
} from '../../core/seo/schema';
import { Seo } from '../../core/seo/seo';
import { About } from './sections/about/about';
import { Catalog } from './sections/catalog/catalog';
import { CollectorBoxSection } from './sections/collector-box-section/collector-box-section';
import { Contact } from './sections/contact/contact';
import { FAQ_ITEMS, Faq } from './sections/faq/faq';
import { GiftBand } from './sections/gift-band/gift-band';
import { Hero } from './sections/hero/hero';
import { Steps } from './sections/steps/steps';

/**
 * Landing de FutGallery. El orden de las secciones se cambia aquí.
 * Las secciones bajo el pliegue se renderizan en el servidor (SEO intacto) y se
 * hidratan al entrar en pantalla, para que el JavaScript inicial sea menor.
 */
@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Hero, CollectorBoxSection, Catalog, Steps, GiftBand, About, Faq, Contact],
  template: `
    <app-hero />
    <app-collector-box-section />
    <app-catalog />
    <!-- Los placeholders llevan el id de su sección: así /#contacto funciona al llegar desde otra página -->
    @defer (on viewport; hydrate on viewport) {
      <app-steps />
    } @placeholder {
      <div id="como-comprar" class="placeholder placeholder--dark"></div>
    }
    @defer (on viewport; hydrate on viewport) {
      <app-gift-band />
    } @placeholder {
      <div class="placeholder"></div>
    }
    @defer (on viewport; hydrate on viewport) {
      <app-about />
    } @placeholder {
      <div id="nosotros" class="placeholder"></div>
    }
    @defer (on viewport; hydrate on viewport) {
      <app-faq />
    } @placeholder {
      <div id="preguntas" class="placeholder"></div>
    }
    @defer (on viewport; hydrate on viewport) {
      <app-contact />
    } @placeholder {
      <div id="contacto" class="placeholder placeholder--dark"></div>
    }
  `,
  styles: `
    .placeholder {
      min-block-size: 60vh;
    }
    .placeholder--dark {
      background: var(--pitch-900);
    }
  `,
})
export class Home {
  constructor() {
    const balls = inject(BallCatalog).all;
    inject(Seo).update({
      ...HOME_META,
      path: '/',
      jsonLd: [
        storeSchema(),
        websiteSchema(),
        ballListSchema(balls),
        collectionSchema(),
        faqSchema(FAQ_ITEMS),
      ],
    });
  }
}
