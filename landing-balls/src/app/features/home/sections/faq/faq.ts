import { ChangeDetectionStrategy, Component } from '@angular/core';
import { COLLECTIONS, PRESENTATIONS, collectionPrice } from '../../../../core/config/presentations';
import { SITE } from '../../../../core/config/site.config';
import { formatCop } from '../../../../core/utils/format';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';

export interface FaqItem {
  question: string;
  answer: string;
}

/** Preguntas frecuentes. Edita las respuestas aquí. */
export const FAQ_ITEMS: FaqItem[] = [
  {
    question: '¿Qué tamaño tiene cada balón?',
    answer: `${SITE.ballSize}, igual en las dos presentaciones.`,
  },
  {
    question: '¿Qué presentaciones tienen y cuánto cuestan?',
    answer: `Cada balón viene en ${PRESENTATIONS.map((p) => `${p.name.toLowerCase()} (${formatCop(p.price)})`).join(' o en ')}. El precio es el mismo para todos los Mundiales.`,
  },
  {
    question: '¿Qué diferencia hay entre la caja plástica y la de acrílico?',
    answer:
      'Las dos traen un código QR que abre la ficha técnica completa del balón (historia, datos curiosos y ficha técnica) en el celular. La caja plástica trae además la ficha básica impresa: sede, año, campeón y resultado de la final; su QR se escanea con la cámara. La caja de acrílico es un poco más grande, trae soporte y un sticker con chip inteligente NFC y código QR: basta con acercar el celular a la caja para abrir la ficha, sin escanear nada.',
  },
  {
    question: '¿Son balones oficiales?',
    answer:
      'Son réplicas de colección en miniatura que reproducen el diseño de cada balón original. No son productos oficiales de la FIFA ni de los fabricantes originales.',
  },
  {
    question: '¿Hacen envíos a toda Colombia?',
    answer: `Sí. ${SITE.shipping.coverage}, en ${SITE.shipping.time}. Te compartimos la guía de seguimiento por WhatsApp. Si prefieres, recógelo en nuestra tienda: ${SITE.store.display}.`,
  },
  {
    question: '¿Cómo puedo pagar?',
    answer: `Aceptamos ${SITE.payments.join(', ')}. Te enviamos los datos al confirmar tu pedido.`,
  },
  {
    question: '¿Puedo comprar varios balones o la colección completa?',
    answer: `Claro. Puedes pedir los balones que quieras en un solo pedido o la colección completa: ${COLLECTIONS.map((c) => `${c.name.toLowerCase()} (${formatCop(collectionPrice(c))})`).join(' o ')}. La vitrina de madera incluye un balón de obsequio y una placa con código QR y chip NFC que abre la colección en 3D y la ficha de cada balón.`,
  },
  {
    question: '¿Qué pasa si el balón que quiero no está en stock?',
    answer:
      'Lo pedimos para ti: para hacer el pedido del balón se deja abonado el 50 % de su valor, y el otro 50 % se paga cuando llegue el producto.',
  },
  {
    question: '¿Sirve como regalo?',
    answer:
      'Es uno de los regalos favoritos para hinchas y coleccionistas. Si es para regalo, avísanos por WhatsApp y lo enviamos sin precio a la vista.',
  },
];

@Component({
  selector: 'app-faq',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [SectionHeading],
  templateUrl: './faq.html',
  styleUrl: './faq.css',
})
export class Faq {
  protected readonly items = FAQ_ITEMS;
}
