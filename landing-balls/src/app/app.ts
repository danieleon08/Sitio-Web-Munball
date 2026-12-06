import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, skip } from 'rxjs';
import { Analytics } from './core/services/analytics';
import { Footer } from './layout/footer/footer';
import { Header } from './layout/header/header';
import { WhatsappFab } from './shared/ui/whatsapp-fab/whatsapp-fab';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, Header, Footer, WhatsappFab],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: { '(document:click)': 'onDocumentClick($event)' },
})
export class App {
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly router = inject(Router);
  private readonly analytics = inject(Analytics);

  constructor() {
    afterNextRender(() => this.analytics.init());

    // Tras cada navegación (no la carga inicial), el foco va al destino:
    // la sección del fragmento o el contenido principal. Así el teclado y los
    // lectores de pantalla no se quedan en el enlace que ya no está a la vista.
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        skip(1),
        takeUntilDestroyed(),
      )
      .subscribe((event) => {
        const fragment = this.router.parseUrl(event.urlAfterRedirects).fragment;
        afterNextRender(() => this.focusTarget(fragment), { injector: this.injector });
      });
  }

  /**
   * Con `<base href="/">`, un `href="#contenido"` llevaría al inicio desde otras rutas;
   * por eso el salto mueve el foco directamente.
   */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    const main = this.main().nativeElement;
    main.focus();
    main.scrollIntoView();
  }

  /** Mide cada clic en un enlace de WhatsApp (evento de conversión). */
  protected onDocumentClick(event: MouseEvent): void {
    const link = (event.target as Element | null)?.closest?.('a[href^="https://wa.me/"]');
    if (!link) return;
    const area = link.closest('section[id], header, footer, [data-area]');
    const location =
      area?.getAttribute('data-area') ?? area?.id ?? area?.tagName.toLowerCase() ?? 'otro';
    this.analytics.track('whatsapp_click', { link_location: location || 'otro', page_path: this.router.url });
  }

  private focusTarget(fragment: string | null): void {
    const target = fragment ? this.document.getElementById(fragment) : null;
    const element = target ?? this.main().nativeElement;
    if (!element.hasAttribute('tabindex')) element.setAttribute('tabindex', '-1');
    element.focus({ preventScroll: true });
  }
}
