import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import {
  COLLECTIONS,
  Collection,
  collectionById,
  collectionPrice,
} from '../../../../../core/config/presentations';
import { BallCatalog } from '../../../../../core/services/ball-catalog';
import { WhatsApp } from '../../../../../core/services/whatsapp';
import { CopPipe } from '../../../../../shared/pipes/cop.pipe';
import { BallLoader } from '../../../../../shared/ui/ball-loader/ball-loader';
import { Icon } from '../../../../../shared/ui/icon/icon';
import { Collection3d } from '../../../../../shared/ui/presentation-3d/collection-3d';

/**
 * Colección completa al final del catálogo: caja de colección de madera (con balón de
 * obsequio) o cajas de acrílico. La caja de colección se puede ver en 3D en un diálogo; el modelo se descarga y
 * se arma solo al abrirlo, y se libera al cerrarlo.
 */
@Component({
  selector: 'app-collection-offers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CopPipe, Icon, BallLoader, Collection3d],
  templateUrl: './collection-offers.html',
  styleUrl: './collection-offers.css',
})
export class CollectionOffers {
  private readonly whatsapp = inject(WhatsApp);
  protected readonly balls = inject(BallCatalog).all;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('showcase');

  /** Cantidad de balones del catálogo (para los textos). */
  readonly total = input.required<number>();

  protected readonly offers = COLLECTIONS.map((item) => this.toOffer(item));
  protected readonly wood = this.toOffer(collectionById('madera'));

  protected readonly showcaseOpen = signal(false);
  protected readonly showcaseReady = signal(false);
  protected readonly showcaseFailed = signal(false);
  /** Balón del indicador de carga: el del Mundial más reciente. */
  protected readonly loaderBall = this.balls[this.balls.length - 1];

  private toOffer(item: Collection) {
    return { ...item, total: collectionPrice(item), link: this.whatsapp.forCollection(item) };
  }

  protected openShowcase(): void {
    this.showcaseReady.set(false);
    this.showcaseFailed.set(false);
    this.showcaseOpen.set(true);
    this.dialog().nativeElement.showModal();
  }

  protected closeShowcase(): void {
    this.dialog().nativeElement.close();
  }

  /** Al cerrar (botón, Escape o clic fuera) se desmonta el 3D y se libera la memoria de la GPU. */
  protected onClosed(): void {
    this.showcaseOpen.set(false);
  }

  /** Clic en el fondo oscuro (fuera del panel): cierra el diálogo. */
  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.closeShowcase();
  }
}
