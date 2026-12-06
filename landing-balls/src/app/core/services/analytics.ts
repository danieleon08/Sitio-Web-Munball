import { DOCUMENT, Injectable, inject } from '@angular/core';
import { SITE } from '../config/site.config';

type Gtag = (...args: unknown[]) => void;
type AnalyticsWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

/**
 * Google Analytics 4. Solo se carga si hay un ID en `SITE.analytics.ga4Id` y solo en el navegador.
 * Evento de conversión principal: `whatsapp_click` (márcalo como evento clave en GA4).
 *
 * Antes de activarlo, revisa con el cliente el aviso de cookies y datos personales (Ley 1581 de 2012).
 */
@Injectable({ providedIn: 'root' })
export class Analytics {
  private readonly document = inject(DOCUMENT);
  private ready = false;

  /** Llamar una vez desde el navegador (afterNextRender). */
  init(): void {
    const id = SITE.analytics.ga4Id;
    const win = this.document.defaultView as AnalyticsWindow | null;
    if (!id || !win || this.ready) return;

    const script = this.document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    this.document.head.appendChild(script);

    win.dataLayer = win.dataLayer ?? [];
    win.gtag = function gtag() {
      // gtag.js espera el objeto `arguments`, no un arreglo.
      win.dataLayer!.push(arguments);
    };
    win.gtag('js', new Date());
    win.gtag('config', id);
    this.ready = true;
  }

  track(event: string, params: Record<string, string> = {}): void {
    const win = this.document.defaultView as AnalyticsWindow | null;
    win?.gtag?.('event', event, params);
  }
}
