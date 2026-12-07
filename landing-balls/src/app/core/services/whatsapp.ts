import { Injectable } from '@angular/core';
import { Collection, PRESENTATIONS, Presentation, collectionPrice } from '../config/presentations';
import { SITE } from '../config/site.config';
import { Ball } from '../models/ball.model';
import { formatCop } from '../utils/format';

export interface OrderRequest {
  name: string;
  city: string;
  ball?: Ball;
  presentation?: Presentation;
  message?: string;
}

/** "Caja plástica ($ 39.500) o Caja de acrílico ($ 55.000)" */
function optionsText(): string {
  return PRESENTATIONS.map(
    (item) => `${item.shortName.toLowerCase()} (${formatCop(item.price)})`,
  ).join(' o ');
}

/** Construye los enlaces de WhatsApp con el mensaje ya escrito. */
@Injectable({ providedIn: 'root' })
export class WhatsApp {
  private readonly phone = SITE.contact.whatsapp;

  link(text: string): string {
    return `https://wa.me/${this.phone}?text=${encodeURIComponent(text)}`;
  }

  general(): string {
    return this.link(`¡Hola, ${SITE.name}! Quiero información sobre los balones de colección.`);
  }

  /** Con presentación: pedido concreto. Sin presentación: pregunta por las dos opciones. */
  forBall(ball: Ball, presentation?: Presentation): string {
    const { year, host } = ball.worldCup;
    const what = `el balón ${ball.name} (${host} ${year})`;
    return this.link(
      presentation
        ? `¡Hola, ${SITE.name}! Quiero ${what} en ${presentation.name.toLowerCase()}, por ${formatCop(presentation.price)}. ¿Está disponible?`
        : `¡Hola, ${SITE.name}! Quiero ${what}. Me interesa en ${optionsText()}. ¿Está disponible?`,
    );
  }

  /** Pedido de la colección completa en una de sus presentaciones. */
  forCollection(collection: Collection): string {
    const gift = collection.giftBall ? ', con el balón de obsequio' : '';
    return this.link(
      `¡Hola, ${SITE.name}! Me interesa la ${collection.name.toLowerCase()}${gift}, por ${formatCop(collectionPrice(collection))}. ¿Cómo hago el pedido?`,
    );
  }

  forOrder(order: OrderRequest): string {
    const lines = [
      `¡Hola, ${SITE.name}!`,
      `Soy ${order.name.trim()}, de ${order.city.trim()}.`,
      order.ball
        ? `Me interesa el balón ${order.ball.name} (${order.ball.worldCup.host} ${order.ball.worldCup.year}).`
        : 'Quiero información sobre los balones de colección.',
    ];
    if (order.presentation) {
      lines.push(
        `Presentación: ${order.presentation.name} (${formatCop(order.presentation.price)}).`,
      );
    }
    const message = order.message?.trim();
    if (message) lines.push(message);
    return this.link(lines.join('\n'));
  }
}
