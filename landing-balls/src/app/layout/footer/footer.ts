import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SITE, STORE_MAPS_URL } from '../../core/config/site.config';
import { NAV_ITEMS } from '../../core/config/navigation';
import { WhatsApp } from '../../core/services/whatsapp';
import { Icon } from '../../shared/ui/icon/icon';
import { BrandLogo } from '../brand-logo/brand-logo';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, Icon, BrandLogo],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly site = SITE;
  protected readonly mapsUrl = STORE_MAPS_URL;
  protected readonly items = NAV_ITEMS;
  protected readonly orderLink = inject(WhatsApp).general();
  protected readonly year = new Date().getFullYear();
}
