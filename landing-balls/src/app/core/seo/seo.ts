import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { SITE } from '../config/site.config';

export type JsonLd = Record<string, unknown>;

export interface PageSeo {
  title: string;
  description: string;
  /** Ruta relativa, empezando por "/". */
  path: string;
  type?: 'website' | 'product';
  /** Ruta relativa de la imagen para compartir (1200 × 630). Por defecto, la general. */
  image?: string;
  imageAlt?: string;
  /** Páginas que no deben indexarse (404, utilidades internas). */
  noindex?: boolean;
  /** Datos estructurados (schema.org) de la página. */
  jsonLd?: JsonLd | JsonLd[];
}

/** Imagen general para compartir (la genera `npm run og` desde /og/general). */
export const DEFAULT_OG_IMAGE = '/og/general.jpg';
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

/** URL absoluta a partir de una ruta del sitio. */
export function absoluteUrl(path: string): string {
  return `${SITE.url}${path.startsWith('/') ? path : `/${path}`}`;
}

/**
 * Title, meta, Open Graph, Twitter Card, canonical, robots y JSON-LD.
 * Usa Title, Meta y DOCUMENT de Angular: funciona igual en SSR/prerender y en el navegador.
 */
@Injectable({ providedIn: 'root' })
export class Seo {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  update(page: PageSeo): void {
    const url = absoluteUrl(page.path);
    const image = absoluteUrl(page.image ?? DEFAULT_OG_IMAGE);
    const imageAlt =
      page.imageAlt ?? `${SITE.name}: réplicas de balones de los Mundiales en caja de colección`;

    this.title.setTitle(page.title);
    this.meta.updateTag({ name: 'description', content: page.description });
    this.meta.updateTag({
      name: 'robots',
      content: page.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',
    });

    this.meta.updateTag({ property: 'og:title', content: page.title });
    this.meta.updateTag({ property: 'og:description', content: page.description });
    this.meta.updateTag({ property: 'og:type', content: page.type ?? 'website' });
    this.meta.updateTag({ property: 'og:url', content: url });
    this.meta.updateTag({ property: 'og:site_name', content: SITE.name });
    this.meta.updateTag({ property: 'og:locale', content: SITE.locale });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:image:width', content: String(OG_IMAGE_SIZE.width) });
    this.meta.updateTag({ property: 'og:image:height', content: String(OG_IMAGE_SIZE.height) });
    this.meta.updateTag({ property: 'og:image:alt', content: imageAlt });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: page.title });
    this.meta.updateTag({ name: 'twitter:description', content: page.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    this.setCanonical(page.noindex ? null : url);
    this.setJsonLd(page.jsonLd);
  }

  private setCanonical(url: string | null): void {
    let link = this.document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!url) {
      link?.remove();
      return;
    }
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', url);
  }

  private setJsonLd(data: PageSeo['jsonLd']): void {
    const id = 'mb-jsonld';
    this.document.getElementById(id)?.remove();
    if (!data) return;
    const script = this.document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    // `<` escapado para que ningún texto pueda cerrar la etiqueta <script>.
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    this.document.head.appendChild(script);
  }
}
