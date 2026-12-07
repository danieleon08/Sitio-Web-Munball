import {
  ChangeDetectionStrategy,
  Component,
  RESPONSE_INIT,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE } from '../../core/config/site.config';
import { Ball, BallSpec } from '../../core/models/ball.model';
import { BallCatalog, ownerPath } from '../../core/services/ball-catalog';
import { Seo } from '../../core/seo/seo';
import { BallArt } from '../../shared/ui/ball-art/ball-art';
import { BallStory } from '../ball-detail/components/ball-story/ball-story';
import { FactGallery } from '../ball-detail/components/fact-gallery/fact-gallery';
import { SpecSheet } from '../ball-detail/components/spec-sheet/spec-sheet';
import { TimelineNav } from '../ball-detail/components/timeline-nav/timeline-nav';
import { NotFound } from '../not-found/not-found';
import { OwnerHero } from './components/owner-hero/owner-hero';

/**
 * Ficha del dueño: `/detail/mundial-2014/info`. Es la página a la que lleva el sticker NFC de la
 * caja de acrílico. Tiene la misma información que la ficha de compra (`/detail/mundial-2014`), pero
 * sin precios ni pedido, y la navegación se queda entre fichas del dueño.
 */
@Component({
  selector: 'app-ball-owner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    OwnerHero,
    BallStory,
    FactGallery,
    SpecSheet,
    TimelineNav,
    BallArt,
    NotFound,
  ],
  templateUrl: './ball-owner.html',
  styleUrls: ['../ball-detail/ball-detail.css', './ball-owner.css'],
})
export class BallOwner {
  private readonly catalog = inject(BallCatalog);
  private readonly seo = inject(Seo);

  /** Parámetro `:mundial` de la ruta, p. ej. `mundial-2014` (withComponentInputBinding). */
  readonly mundial = input.required<string>();

  protected readonly ball = computed(() => this.catalog.byDetailKey(this.mundial()));
  protected readonly neighbors = computed(() => {
    const ball = this.ball();
    return ball ? this.catalog.neighbors(ball.slug) : {};
  });
  protected readonly all = this.catalog.all;
  protected readonly ownerPath = ownerPath;

  protected readonly worldCupSpecs = computed<BallSpec[]>(() => {
    const wc = this.ball()?.worldCup;
    if (!wc) return [];
    const rows: (BallSpec | null)[] = [
      { label: 'Sede', value: wc.host },
      wc.champion ? { label: 'Campeón', value: wc.champion } : null,
      wc.final ? { label: 'Final', value: wc.final } : null,
      wc.finalVenue ? { label: 'Estadio de la final', value: wc.finalVenue } : null,
      wc.topScorer ? { label: 'Goleador', value: wc.topScorer } : null,
      { label: 'Selecciones', value: String(wc.teams) },
    ];
    return rows.filter((row): row is BallSpec => row !== null);
  });

  protected readonly ballSpecs = computed<BallSpec[]>(() => {
    const ball = this.ball();
    return ball ? [{ label: 'Fabricante', value: ball.manufacturer }, ...ball.specs] : [];
  });

  /** Solo existe en el servidor: permite responder 404 a un Mundial inexistente. */
  private readonly response = inject(RESPONSE_INIT, { optional: true });

  constructor() {
    effect(() => {
      const ball = this.ball();
      if (ball) this.updateSeo(ball);
      else if (this.response) this.response.status = 404;
    });
  }

  private updateSeo(ball: Ball): void {
    const { host, year } = ball.worldCup;
    this.seo.update({
      title: `${ball.name} · Mundial ${year} | Tu réplica ${SITE.name}`,
      description: `La historia, la ficha técnica y los datos del balón ${ball.name} del Mundial ${host} ${year}, para quien tiene su réplica ${SITE.name}.`,
      path: ownerPath(ball),
      image: `/og/${ball.slug}.jpg`,
      imageAlt: `Réplica del balón ${ball.name} del Mundial ${year} en caja de acrílico con soporte, ${SITE.name}`,
      // Es la misma información de /detail/:mundial: no se indexa para no duplicarla.
      noindex: true,
    });
  }
}
