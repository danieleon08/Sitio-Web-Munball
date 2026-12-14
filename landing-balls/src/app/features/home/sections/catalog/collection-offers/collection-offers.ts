import { Location } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import {
  COLLECTIONS,
  Collection,
  collectionById,
  collectionPrice,
} from '../../../../../core/config/presentations';
import { Ball } from '../../../../../core/models/ball.model';
import { BallCatalog, ownerPath } from '../../../../../core/services/ball-catalog';
import { WhatsApp } from '../../../../../core/services/whatsapp';
import { CopPipe } from '../../../../../shared/pipes/cop.pipe';
import { BallLoader } from '../../../../../shared/ui/ball-loader/ball-loader';
import { Icon } from '../../../../../shared/ui/icon/icon';
import { Collection3d } from '../../../../../shared/ui/presentation-3d/collection-3d';

/**
 * Colección completa al final del catálogo: caja de colección de madera (con balón de
 * obsequio) o cajas de acrílico. La caja de colección se puede ver en 3D en un diálogo; el modelo se descarga y
 * se arma solo al abrirlo, y se libera al cerrarlo.
 *
 * `/coleccion` (la dirección del QR y el chip NFC de la placa de la caja) abre el diálogo al cargar
 * la página; al cerrarlo, la dirección vuelve a `/` y la página queda en esta sección.
 */
@Component({
  selector: 'app-collection-offers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CopPipe, Icon, BallLoader, Collection3d, RouterLink],
  templateUrl: './collection-offers.html',
  styleUrl: './collection-offers.css',
})
export class CollectionOffers {
  private readonly whatsapp = inject(WhatsApp);
  protected readonly balls = inject(BallCatalog).all;
  private readonly location = inject(Location);
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('showcase');
  private readonly offersEl = viewChild.required<ElementRef<HTMLElement>>('offersEl');
  /** Se llegó por `/coleccion` (QR o NFC de la caja): el diálogo se abre solo. */
  private readonly deepLink = inject(ActivatedRoute).snapshot.data['showcase'] === true;

  /** Cantidad de balones del catálogo (para los textos). */
  readonly total = input.required<number>();

  protected readonly offers = COLLECTIONS.map((item) => this.toOffer(item));
  protected readonly wood = this.toOffer(collectionById('madera'));

  protected readonly showcaseOpen = signal(false);
  protected readonly showcaseReady = signal(false);
  protected readonly showcaseFailed = signal(false);
  /** Balón destacado en la caja 3D: su nombre y el enlace a la ficha van en el pie del diálogo. */
  protected readonly picked = signal<Ball | null>(null);
  protected readonly ownerPathOf = ownerPath;
  /** Balón del indicador de carga: el del Mundial más reciente. */
  protected readonly loaderBall = this.balls[this.balls.length - 1];

  constructor() {
    if (this.deepLink) afterNextRender(() => this.openShowcase());
  }

  private toOffer(item: Collection) {
    return { ...item, total: collectionPrice(item), link: this.whatsapp.forCollection(item) };
  }

  protected openShowcase(): void {
    this.showcaseReady.set(false);
    this.showcaseFailed.set(false);
    this.picked.set(null);
    this.showcaseOpen.set(true);
    this.dialog().nativeElement.showModal();
  }

  protected closeShowcase(): void {
    this.dialog().nativeElement.close();
  }

  /** Al cerrar (botón, Escape o clic fuera) se desmonta el 3D y se libera la memoria de la GPU. */
  protected onClosed(): void {
    this.showcaseOpen.set(false);
    this.picked.set(null);
    if (this.deepLink && this.location.path() === '/coleccion') {
      this.location.replaceState('/');
      this.offersEl().nativeElement.scrollIntoView({ block: 'start' });
    }
  }

  /** Clic en el fondo oscuro (fuera del panel): cierra el diálogo. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.closeShowcase();
  }
}
