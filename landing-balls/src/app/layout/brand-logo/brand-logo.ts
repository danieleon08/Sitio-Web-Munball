import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Logotipo provisional de FutGallery: balón de tiza + palabra en display condensada.
 * La segunda parte del nombre va en el color de acento (--card).
 */
@Component({
  selector: 'app-brand-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="13.5" fill="var(--chalk-50)" />
      <path d="M16 9.6l6 4.4-2.3 7h-7.4L10 14z" fill="var(--ink)" />
      <path
        d="M16 2.5v7.1M22 14l6.5-2M19.7 21l4 5.6M12.3 21l-4 5.6M10 14l-6.5-2"
        stroke="var(--ink)"
        stroke-width="1.6"
        stroke-linecap="round"
      />
      <circle cx="16" cy="16" r="13.5" fill="none" stroke="var(--card)" stroke-width="2" />
    </svg>
    <span class="word">Fut<span>Gallery</span></span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
    }
    .word {
      font-family: var(--font-display);
      font-size: 1.55rem;
      font-weight: 900;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      line-height: 1;
    }
    .word span {
      color: var(--card);
    }
  `,
})
export class BrandLogo {}
