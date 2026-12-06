import { ChangeDetectionStrategy, Component, input, model } from '@angular/core';
import { PRESENTATIONS, PresentationId } from '../../../core/config/presentations';
import { CopPipe } from '../../pipes/cop.pipe';

let nextId = 0;

/**
 * Selector de presentación (caja plástica / caja de acrílico) con radios nativos:
 * teclado con flechas y lectores de pantalla funcionan sin código extra.
 * Toma el color del texto de la sección, así sirve en fondo claro u oscuro.
 */
@Component({
  selector: 'app-presentation-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CopPipe],
  templateUrl: './presentation-picker.html',
  styleUrl: './presentation-picker.css',
})
export class PresentationPicker {
  readonly value = model.required<PresentationId>();
  readonly legend = input('Elige la presentación');

  protected readonly presentations = PRESENTATIONS;
  protected readonly name = `presentation-${nextId++}`;
}
