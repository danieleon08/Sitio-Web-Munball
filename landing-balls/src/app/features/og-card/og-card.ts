import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { BallCatalog } from '../../core/services/ball-catalog';
import { LOWEST_PRICE } from '../../core/config/presentations';
import { Seo } from '../../core/seo/seo';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { BallArt } from '../../shared/ui/ball-art/ball-art';
import { CollectorBox } from '../../shared/ui/collector-box/collector-box';
import { BrandLogo } from '../../layout/brand-logo/brand-logo';

/**
 * Ruta interna (no indexable) que dibuja las imágenes para compartir.
 * `npm run og` la captura y guarda los PNG en public/og/.
 * - /og/general → imagen general · /og/regalos → página de regalos
 * - /og/logo → logo cuadrado (512 × 512) · /og/<slug> → cada balón
 */
@Component({
  selector: 'app-og-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BallArt, CollectorBox, BrandLogo, CopPipe],
  templateUrl: './og-card.html',
  styleUrl: './og-card.css',
})
export class OgCard {
  private readonly catalog = inject(BallCatalog);

  readonly slug = input.required<string>();

  protected readonly domain = SITE.url.replace(/^https?:\/\//, '');
  protected readonly slogan = SITE.slogan;
  protected readonly total = this.catalog.all.length;
  protected readonly lowest = LOWEST_PRICE;
  protected readonly ball = computed(() => this.catalog.bySlug(this.slug()));
  protected readonly row = [
    'uruguay-1930-tiento-t-model',
    'mexico-1970-telstar',
    'argentina-1978-tango',
    'brasil-2014-brazuca',
    'norteamerica-2026-trionda',
  ]
    .map((slug) => this.catalog.bySlug(slug))
    .filter((ball) => ball !== undefined);
  protected readonly giftRow = this.row.slice(1, 4);

  constructor() {
    inject(Seo).update({
      title: `Imagen para compartir · ${SITE.name}`,
      description: 'Ruta interna para generar imágenes.',
      path: '/og',
      noindex: true,
    });
  }
}
