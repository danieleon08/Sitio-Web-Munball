import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE, STORE_MAPS_URL } from '../../../../core/config/site.config';
import { WhatsApp } from '../../../../core/services/whatsapp';
import { Icon, IconName } from '../../../../shared/ui/icon/icon';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';

interface Step {
  icon: IconName;
  title: string;
  text: string;
  /** Dirección de la tienda para recoger el pedido (solo el último paso). */
  pickup?: { label: string; address: string; mapsUrl: string };
}

/** Sección "Cómo comprar": el proceso real de compra, en orden. */
@Component({
  selector: 'app-steps',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Icon, SectionHeading],
  templateUrl: './steps.html',
  styleUrl: './steps.css',
})
export class Steps {
  protected readonly orderLink = inject(WhatsApp).general();
  protected readonly steps: Step[] = [
    {
      icon: 'search',
      title: 'Elige tu balón',
      text: 'Recorre la colección y abre la ficha del Mundial que más te emociona.',
    },
    {
      icon: 'whatsapp',
      title: 'Escríbenos por WhatsApp',
      text: 'Toca "Lo quiero" y te llega un mensaje listo con el balón elegido. Te confirmamos disponibilidad y envío.',
    },
    {
      icon: 'card',
      title: 'Paga como prefieras',
      text: `${SITE.payments.join(', ')}.`,
    },
    {
      icon: 'truck',
      title: 'Recíbelo o recógelo',
      text: `${SITE.shipping.coverage}, en ${SITE.shipping.time}. Llega protegido en su caja. También puedes recogerlo en nuestra tienda.`,
      pickup: {
        label: `Tienda ${SITE.name}`,
        address: SITE.store.display,
        mapsUrl: STORE_MAPS_URL,
      },
    },
  ];
}
