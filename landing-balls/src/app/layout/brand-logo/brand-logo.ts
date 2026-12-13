import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { LOGO_MARK, LOGO_WORD } from './brand-logo-paths';

/** Separación entre isotipo y palabra, en unidades del logo original. */
const ROW_GAP = 72;
const STACK_GAP = 34;
/** En horizontal, la palabra mide el 40 % del alto del isotipo. */
const ROW_WORD_SCALE = (LOGO_MARK.height * 0.4) / LOGO_WORD.height;

/**
 * Logo de FutGallery en vector: isotipo (vitrina con balón) + palabra FUTGALLERY.
 * - `row` (por defecto): horizontal, para el header y las imágenes para compartir.
 * - `stack`: apilado como el logo original, para el footer.
 * El alto se controla con `--logo-h`; los colores con `--logo-mark` y `--logo-word`
 * (por defecto, dorado de marca). Es decorativo: el enlace que lo envuelve lleva el nombre.
 */
@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="viewBox()" aria-hidden="true" focusable="false">
      <g class="mark" [attr.transform]="markTransform()">
        <path class="glass" [attr.d]="mark.glass" />
        <path fill-rule="evenodd" [attr.d]="mark.solid" />
      </g>
      <path class="word" fill-rule="evenodd" [attr.transform]="wordTransform()" [attr.d]="word.d" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
    }
    svg {
      display: block;
      block-size: var(--logo-h, 2.75rem);
      inline-size: auto;
      overflow: visible;
    }
    .mark {
      fill: var(--logo-mark, var(--card));
    }
    .glass {
      opacity: 0.5;
    }
    .word {
      fill: var(--logo-word, var(--card));
    }
  `,
})
export class BrandLogo {
  readonly layout = input<'row' | 'stack'>('row');

  protected readonly mark = LOGO_MARK;
  protected readonly word = LOGO_WORD;

  protected readonly viewBox = computed(() =>
    this.layout() === 'stack'
      ? `0 0 ${LOGO_WORD.width} ${LOGO_MARK.height + STACK_GAP + LOGO_WORD.height}`
      : `0 0 ${round(LOGO_MARK.width + ROW_GAP + LOGO_WORD.width * ROW_WORD_SCALE)} ${LOGO_MARK.height}`,
  );

  protected readonly markTransform = computed(() =>
    this.layout() === 'stack' ? `translate(${(LOGO_WORD.width - LOGO_MARK.width) / 2} 0)` : null,
  );

  protected readonly wordTransform = computed(() => {
    if (this.layout() === 'stack') return `translate(0 ${LOGO_MARK.height + STACK_GAP})`;
    const y = (LOGO_MARK.height - LOGO_WORD.height * ROW_WORD_SCALE) / 2;
    return `translate(${LOGO_MARK.width + ROW_GAP} ${round(y)}) scale(${round(ROW_WORD_SCALE, 3)})`;
  });
}

function round(value: number, digits = 1): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}
