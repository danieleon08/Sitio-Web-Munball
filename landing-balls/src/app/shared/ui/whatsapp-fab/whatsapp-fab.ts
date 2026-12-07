import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { WhatsApp } from '../../../core/services/whatsapp';
import { Icon } from '../icon/icon';

/**
 * Botón flotante para escribir por WhatsApp desde cualquier punto de la página.
 * Entra con un rebote suave, emite dos ondas para llamar la atención (una sola vez, no en bucle)
 * y en escritorio despliega la etiqueta. Sin movimiento si el visitante lo prefiere así.
 */
@Component({
  selector: 'app-whatsapp-fab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon],
  template: `
    <a class="fab" [href]="link" target="_blank" rel="noopener">
      <span class="fab__glyph">
        <span class="fab__wave" aria-hidden="true"></span>
        <span class="fab__wave fab__wave--late" aria-hidden="true"></span>
        <app-icon class="fab__icon" name="whatsapp" [size]="28" />
      </span>
      <span class="fab__label">Escríbenos</span>
      <span class="visually-hidden">por WhatsApp (abre una pestaña nueva)</span>
    </a>
  `,
  styles: `
    .fab {
      --focus-ring: var(--card);
      --wa: #12783f;
      --wa-dark: #0c5e30;
      position: fixed;
      inset-inline-end: max(1rem, env(safe-area-inset-right));
      inset-block-end: max(1rem, env(safe-area-inset-bottom));
      z-index: 40;
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      min-block-size: 60px;
      min-inline-size: 60px;
      padding: 0;
      border-radius: 999px;
      background: linear-gradient(145deg, #1a9150, var(--wa) 55%, var(--wa-dark));
      color: #fff;
      font-weight: 600;
      text-decoration: none;
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.22),
        0 0 0 1px color-mix(in srgb, var(--pitch-950) 8%, transparent),
        0 12px 28px -10px color-mix(in srgb, var(--pitch-950) 70%, transparent);
      transition:
        translate var(--dur) var(--ease-out),
        box-shadow var(--dur) var(--ease-out),
        background-color var(--dur-fast) ease;
    }

    .fab__glyph {
      position: relative;
      display: grid;
      place-items: center;
      inline-size: 60px;
      block-size: 60px;
      flex-shrink: 0;
    }

    .fab__icon {
      position: relative;
      transition:
        rotate 420ms var(--ease-out),
        scale 420ms var(--ease-out);
    }

    /* Ondas: solo decorativas, detrás del glifo */
    .fab__wave {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2px solid rgb(37 211 102 / 0.55);
      opacity: 0;
      pointer-events: none;
    }

    .fab__label {
      display: none;
    }

    .fab:hover {
      translate: 0 -3px;
      box-shadow:
        inset 0 1px 0 rgb(255 255 255 / 0.26),
        0 0 0 1px color-mix(in srgb, var(--pitch-950) 8%, transparent),
        0 18px 34px -12px color-mix(in srgb, var(--pitch-950) 75%, transparent);
    }

    .fab:hover .fab__icon,
    .fab:focus-visible .fab__icon {
      rotate: -12deg;
      scale: 1.08;
    }

    .fab:active {
      translate: 0 0;
      scale: 0.97;
    }

    @media (min-width: 768px) {
      .fab {
        padding-inline-end: 1.35rem;
      }
      .fab__glyph {
        inline-size: 52px;
        margin-inline-start: 4px;
      }
      .fab__label {
        display: inline;
      }
    }

    @media (prefers-reduced-motion: no-preference) {
      .fab {
        animation: fab-in 700ms var(--ease-out) 600ms backwards;
      }
      .fab__wave {
        animation: fab-wave 1.8s var(--ease-out) 1.4s 2;
      }
      .fab__wave--late {
        animation-delay: 1.9s;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .fab,
      .fab__icon {
        transition: none;
      }
      .fab:hover {
        translate: none;
      }
    }

    @keyframes fab-in {
      from {
        opacity: 0;
        translate: 0 24px;
        scale: 0.6;
      }
      60% {
        opacity: 1;
        scale: 1.06;
      }
    }

    @keyframes fab-wave {
      from {
        opacity: 0.9;
        scale: 0.85;
      }
      to {
        opacity: 0;
        scale: 1.7;
      }
    }

    @media (forced-colors: active) {
      .fab {
        border: 2px solid ButtonText;
      }
    }
  `,
})
export class WhatsappFab {
  protected readonly link = inject(WhatsApp).general();
}
