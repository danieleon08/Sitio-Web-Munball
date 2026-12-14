import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PresentationId, presentationById } from '../../../../core/config/presentations';
import { SITE } from '../../../../core/config/site.config';
import { Ball } from '../../../../core/models/ball.model';
import { absoluteUrl } from '../../../../core/seo/seo';
import { BallCatalog, OWNER_BOX_PARAM, ballPath } from '../../../../core/services/ball-catalog';
import { toRoman } from '../../../../core/utils/format';
import { CollectorBox } from '../../../../shared/ui/collector-box/collector-box';
import { BallLoader } from '../../../../shared/ui/ball-loader/ball-loader';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Presentation3d } from '../../../../shared/ui/presentation-3d/presentation-3d';

interface QuickFact {
  label: string;
  value: string;
}

type ShareState = 'idle' | 'copied' | 'error';

/**
 * Cabecera de la ficha del dueño: igual que la de compra (mismos estilos), pero sin precio,
 * selector ni botón de pedido. Ese espacio lo ocupan los datos clave del Mundial, lo que trae
 * la caja de acrílico y la opción de compartir el balón.
 */
@Component({
  selector: 'app-owner-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CollectorBox, BallLoader, Icon, Presentation3d],
  templateUrl: './owner-hero.html',
  styleUrls: ['../../../ball-detail/components/detail-hero/detail-hero.css', './owner-hero.css'],
})
export class OwnerHero {
  private readonly catalog = inject(BallCatalog);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly ball = input.required<Ball>();

  /**
   * Caja de la que viene el visitante: la de acrílico (sticker NFC + QR, la dirección sin
   * parámetros) o la plástica (su QR añade `?caja=plastico`). La ficha es estática, así que el
   * parámetro se lee en el navegador, después de hidratar: el HTML del servidor es el del acrílico.
   */
  protected readonly variant = signal<PresentationId>('acrilico');
  protected readonly presentation = computed(() => presentationById(this.variant()));
  protected readonly ballSize = SITE.ballSize;
  protected readonly viewerReady = signal(false);
  /** Sin WebGL o con error de carga: se muestra la ilustración de respaldo. */
  protected readonly viewerFailed = signal(false);
  protected readonly roman = computed(() => toRoman(this.ball().worldCup.edition));
  protected readonly era = computed(() => this.catalog.eraInfo(this.ball().era));
  protected readonly total = this.catalog.all.length;

  /**
   * Datos clave del Mundial, en lugar del precio. Son datos cortos para que quepan en las
   * casillas; el goleador (a veces varios jugadores) queda completo en la ficha de abajo.
   */
  protected readonly facts = computed<QuickFact[]>(() => {
    const wc = this.ball().worldCup;
    return [
      { label: 'Edición', value: `${wc.edition} de ${this.total}` },
      { label: 'Sede', value: wc.host },
      { label: 'Campeón', value: wc.champion ?? 'Por definirse' },
      { label: 'Selecciones', value: String(wc.teams) },
    ];
  });

  protected readonly shareState = signal<ShareState>('idle');
  private resetTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      if (route.snapshot.queryParamMap.get(OWNER_BOX_PARAM) === 'plastico') {
        this.variant.set('plastico');
      }
    });
    this.destroyRef.onDestroy(() => clearTimeout(this.resetTimer));
  }

  /**
   * Comparte la ficha pública del balón (la de la tienda): así quien la reciba puede
   * conocerlo y pedir el suyo. Usa el menú de compartir del celular y, si no existe,
   * copia el enlace.
   */
  protected async share(): Promise<void> {
    const ball = this.ball();
    const navigator = this.document.defaultView?.navigator;
    if (!navigator) return;
    const url = absoluteUrl(ballPath(ball));
    const text = `Mira mi réplica del balón ${ball.name} del Mundial ${ball.worldCup.year}.`;

    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: `${ball.name} · ${SITE.name}`, text, url });
        return;
      } catch (error) {
        // Cerrar el menú de compartir no es un error.
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      this.flash('copied');
    } catch {
      this.flash('error');
    }
  }

  private flash(state: ShareState): void {
    this.shareState.set(state);
    clearTimeout(this.resetTimer);
    this.resetTimer = setTimeout(() => this.shareState.set('idle'), 3000);
  }
}
