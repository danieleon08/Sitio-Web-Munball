import {
  ChangeDetectionStrategy,
  Component,
  RESPONSE_INIT,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { SITE } from '../../core/config/site.config';
import { Ball, BallSpec } from '../../core/models/ball.model';
import { BallCatalog, ballPath } from '../../core/services/ball-catalog';
import { ballDescription, ballTitle } from '../../core/seo/page-meta';
import { breadcrumbSchema, productSchema } from '../../core/seo/schema';
import { Seo } from '../../core/seo/seo';
import { BallCard } from '../../shared/ui/ball-card/ball-card';
import { NotFound } from '../not-found/not-found';
import { BallStory } from './components/ball-story/ball-story';
import { FactGallery } from './components/fact-gallery/fact-gallery';
import { DetailHero } from './components/detail-hero/detail-hero';
import { SpecSheet } from './components/spec-sheet/spec-sheet';
import { TimelineNav } from './components/timeline-nav/timeline-nav';

/** Ficha de un balón: `/detail/mundial-2014`. */
@Component({
  selector: 'app-ball-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DetailHero, BallStory, FactGallery, SpecSheet, TimelineNav, BallCard, NotFound],
  templateUrl: './ball-detail.html',
  styleUrl: './ball-detail.css',
})
export class BallDetail {
  private readonly catalog = inject(BallCatalog);
  private readonly seo = inject(Seo);

  /** Parámetro `:mundial` de la ruta, p. ej. `mundial-2014` (withComponentInputBinding). */
  readonly mundial = input.required<string>();

  protected readonly ball = computed(() => this.catalog.byDetailKey(this.mundial()));
  protected readonly neighbors = computed(() => {
    const ball = this.ball();
    return ball ? this.catalog.neighbors(ball.slug) : {};
  });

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

  /** Otros balones de la misma época, empezando por los más cercanos en el tiempo. */
  protected readonly related = computed<Ball[]>(() => {
    const ball = this.ball();
    if (!ball) return [];
    return this.catalog.all
      .filter((other) => other.era === ball.era && other.slug !== ball.slug)
      .sort(
        (a, b) =>
          Math.abs(a.worldCup.year - ball.worldCup.year) -
          Math.abs(b.worldCup.year - ball.worldCup.year),
      )
      .slice(0, 3);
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
    const path = ballPath(ball);
    this.seo.update({
      title: ballTitle(ball),
      description: ballDescription(ball),
      path,
      type: 'product',
      image: `/og/${ball.slug}.jpg`,
      imageAlt: `Réplica del balón ${ball.name} del Mundial ${ball.worldCup.year} en caja de acrílico con soporte, ${SITE.name}`,
      jsonLd: [
        productSchema(ball),
        breadcrumbSchema([
          { name: 'Inicio', path: '/' },
          { name: `Réplica balón ${ball.name}`, path },
        ]),
      ],
    });
  }
}
