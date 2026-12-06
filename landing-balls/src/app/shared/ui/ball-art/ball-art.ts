import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Ball } from '../../../core/models/ball.model';

let nextId = 0;

/** Ruta de la foto de un balón (generada desde su modelo 3D con `npm run balls`). */
export function ballImage(slug: string, size: 384 | 768 = 768): string {
  return size === 768 ? `/balls/${slug}.webp` : `/balls/${slug}-${size}.webp`;
}

/**
 * Foto de un balón, la misma en todo el sitio: catálogo, portada, fichas y cajas.
 * Las fotos salen del modelo 3D (`npm run balls`), así que coinciden con el visor 3D.
 *
 * La foto tiene luz frontal pareja; el brillo y la sombra los pone una capa SVG encima,
 * por eso la foto puede girar (`spin`) sin que la luz gire con ella.
 */
@Component({
  selector: 'app-ball-art',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ball-art.html',
  styleUrl: './ball-art.css',
})
export class BallArt {
  readonly ball = input.required<Ball>();
  /** Texto alternativo. Si está vacío, la imagen se trata como decorativa. */
  readonly label = input('');
  /** Gira lentamente el balón (se desactiva con movimiento reducido). */
  readonly spin = input(false);
  /** Ancho con el que se muestra, para que el navegador elija la foto adecuada. */
  readonly sizes = input('(min-width: 960px) 18rem, 45vw');
  /** Carga inmediata y prioritaria (solo para la imagen principal de la página). */
  readonly eager = input(false);

  protected readonly uid = `mb-ball-${nextId++}`;
  protected readonly src = computed(() => ballImage(this.ball().slug));
  protected readonly srcset = computed(() => {
    const slug = this.ball().slug;
    return `${ballImage(slug, 384)} 384w, ${ballImage(slug)} 768w`;
  });
  protected readonly leather = computed(() => this.ball().era === 'cuero');
}
