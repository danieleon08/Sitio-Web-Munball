import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { NAV_ITEMS } from '../../core/config/navigation';
import { SITE } from '../../core/config/site.config';
import { WhatsApp } from '../../core/services/whatsapp';
import { Icon } from '../../shared/ui/icon/icon';
import { BrandLogo } from '../brand-logo/brand-logo';

/** Ancho a partir del cual la navegación se muestra en línea (coincide con header.css). */
const WIDE_QUERY = '(min-width: 1024px)';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, BrandLogo],
  templateUrl: './header.html',
  styleUrl: './header.css',
})
export class Header {
  protected readonly site = SITE;
  protected readonly items = NAV_ITEMS;
  protected readonly orderLink = inject(WhatsApp).general();
  /** En SSR se asume móvil: el menú es un popover nativo hasta que el navegador mide. */
  protected readonly wide = signal(false);

  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const query = matchMedia(WIDE_QUERY);
      const sync = () => this.wide.set(query.matches);
      sync();
      query.addEventListener('change', sync);
      destroyRef.onDestroy(() => query.removeEventListener('change', sync));
    });
  }

  /** Cierra el menú móvil al elegir una sección. */
  protected closeMenu(): void {
    const menu = this.menu().nativeElement;
    if (!this.wide() && menu.matches(':popover-open')) menu.hidePopover();
  }
}
