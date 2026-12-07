/*
 * From Uiverse.io by alexruix - https://uiverse.io/alexruix/tame-fly-42
 * MIT License, Copyright (c) alexruix (Alex Ruiz)
 */
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Ball } from '../../../core/models/ball.model';
import { ballImage } from '../ball-art/ball-art';

/**
 * Indicador de carga de los modelos 3D: un balón del Mundial que sube rebotando por una escalera.
 * Adaptado del loader "tame-fly-42" de Uiverse.io: la pelota es la foto del balón y los escalones
 * toman el color del texto de la sección (sirve en fondo claro u oscuro).
 */
@Component({
  selector: 'app-ball-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ball-loader.html',
  styleUrl: './ball-loader.css',
  host: { role: 'status' },
})
export class BallLoader {
  /** Balón que rebota. */
  readonly ball = input.required<Ball>();
  /** Qué se está cargando. Lo leen los lectores de pantalla; se ve solo con `showLabel`. */
  readonly label = input('Cargando el modelo 3D');
  /** Muestra el texto debajo de la escalera. */
  readonly showLabel = input(false);

  protected readonly src = computed(() => ballImage(this.ball().slug, 384));
}
