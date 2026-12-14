import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  LOWEST_COLLECTION_PRICE,
  LOWEST_PRICE,
  PRESENTATIONS,
  presentationById,
} from '../../core/config/presentations';
import { SITE } from '../../core/config/site.config';
import { Ball } from '../../core/models/ball.model';
import { BallCatalog } from '../../core/services/ball-catalog';
import { WhatsApp } from '../../core/services/whatsapp';
import { GIFTS_META } from '../../core/seo/page-meta';
import { breadcrumbSchema, faqSchema } from '../../core/seo/schema';
import { Seo } from '../../core/seo/seo';
import { formatCop } from '../../core/utils/format';
import { CopPipe } from '../../shared/pipes/cop.pipe';
import { BallArt } from '../../shared/ui/ball-art/ball-art';
import { BallCard } from '../../shared/ui/ball-card/ball-card';
import { Icon } from '../../shared/ui/icon/icon';
import { SectionHeading } from '../../shared/ui/section-heading/section-heading';

interface GiftIdea {
  title: string;
  text: string;
  price: number;
  priceLabel: string;
  message: string;
}

/** Preguntas frecuentes de regalo. Solo afirmaciones confirmadas en site.config.ts. */
export const GIFT_FAQ = [
  {
    question: '¿Qué balón le regalo a un hincha?',
    answer:
      'Piensa en un recuerdo: el Mundial del año en que nació, el primero que vio en televisión, la final que más gritó o el balón de su selección campeona. Si dudas, escríbenos por WhatsApp y te ayudamos a elegir.',
  },
  {
    question: '¿En qué caja viene?',
    answer: `En dos presentaciones: ${PRESENTATIONS.map((p) => `${p.name.toLowerCase()} (${formatCop(p.price)})`).join(' o ')}. Las dos traen un código QR que abre la ficha completa del balón en el celular; la plástica trae además la ficha básica impresa, y la de acrílico, soporte y un chip NFC: basta con acercar el celular. Para regalo, la de acrílico luce más en una repisa.`,
  },
  {
    question: '¿Cuánto tarda en llegar el regalo?',
    answer: `${SITE.shipping.coverage}, en ${SITE.shipping.time}. Si lo necesitas para una fecha especial, cuéntanos al pedir. En Bogotá también puedes recogerlo en ${SITE.store.display}.`,
  },
  {
    question: '¿Puedo regalar varios balones o la colección completa?',
    answer: `Sí. Puedes armar un regalo con los balones que quieras o regalar la colección completa de los 23 balones desde ${formatCop(LOWEST_COLLECTION_PRICE)}, en caja de colección de madera con un balón de obsequio.`,
  },
];

const MIN_YEAR = 1900;

@Component({
  selector: 'app-gifts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BallArt, BallCard, Icon, SectionHeading, CopPipe],
  templateUrl: './gifts.html',
  styleUrl: './gifts.css',
})
export class Gifts {
  private readonly catalog = inject(BallCatalog);
  private readonly whatsapp = inject(WhatsApp);

  protected readonly faq = GIFT_FAQ;
  protected readonly store = SITE.store;
  protected readonly lowest = LOWEST_PRICE;
  protected readonly heroBalls = [
    'mexico-1986-azteca',
    'mexico-1970-telstar',
    'brasil-2014-brazuca',
  ]
    .map((slug) => this.catalog.bySlug(slug))
    .filter((ball) => ball !== undefined);
  protected readonly giftLink = this.whatsapp.link(
    `¡Hola, ${SITE.name}! Quiero regalar un balón de colección. ¿Me ayudan a elegir?`,
  );

  protected readonly ideas: GiftIdea[] = [
    {
      title: 'Un balón con historia',
      text: `El de su Mundial favorito, el de la final que nunca olvida o el del año en que nació. En caja plástica o en ${presentationById('acrilico').name.toLowerCase()}.`,
      price: LOWEST_PRICE,
      priceLabel: 'Desde',
      message: `¡Hola, ${SITE.name}! Quiero regalar un balón. ¿Me ayudan a elegir cuál?`,
    },
    {
      title: 'Los Mundiales de su vida',
      text: 'Tres balones que cuentan su historia de hincha: el primer Mundial que vio, el que más celebró y el más reciente.',
      price: LOWEST_PRICE * 3,
      priceLabel: '3 balones desde',
      message: `¡Hola, ${SITE.name}! Quiero regalar tres balones de distintos Mundiales. ¿Me ayudan a armarlo?`,
    },
    {
      title: 'La colección completa',
      text: `Los ${this.catalog.all.length} balones de la historia de los Mundiales, en caja de colección de madera o en cajas de acrílico. El regalo definitivo para un coleccionista.`,
      price: LOWEST_COLLECTION_PRICE,
      priceLabel: 'Los 23 desde',
      message: `¡Hola, ${SITE.name}! Quiero regalar la colección completa de los 23 balones.`,
    },
  ].map((idea) => ({ ...idea, message: this.whatsapp.link(idea.message) }));

  protected readonly occasions = [
    { title: 'Día del Padre', text: 'Para el papá que te enseñó a ver los Mundiales.' },
    { title: 'Cumpleaños', text: 'El balón del Mundial del año en que nació.' },
    {
      title: 'Navidad y amigo secreto',
      text: 'Un detalle que se exhibe todo el año, no se guarda en un cajón.',
    },
    { title: 'Grados y jubilaciones', text: 'Un recuerdo para la oficina o la repisa de la casa.' },
  ];

  /** Buscador "el balón de su año". */
  protected readonly birthYear = signal<number | null>(null);
  protected readonly maxYear = this.catalog.all[this.catalog.all.length - 1].worldCup.year;
  protected readonly suggestion = computed<{ first?: Ball; memory?: Ball } | null>(() => {
    const year = this.birthYear();
    if (year === null || year < MIN_YEAR || year > this.maxYear) return null;
    const firstFrom = (from: number) => this.catalog.all.find((ball) => ball.worldCup.year >= from);
    const first = firstFrom(year);
    const memory = firstFrom(year + 8);
    return { first, memory: memory && memory.slug !== first?.slug ? memory : undefined };
  });
  /** Tarjetas del buscador, en orden. Cada una entra con su balón rodando (ver gifts.css). */
  protected readonly picks = computed(() => {
    const result = this.suggestion();
    if (!result) return [];
    return [
      { why: 'El primer Mundial de su vida', ball: result.first },
      { why: 'El primer Mundial que seguramente recuerda', ball: result.memory },
    ].filter((pick): pick is { why: string; ball: Ball } => !!pick.ball);
  });
  protected readonly yearError = computed(() => {
    const year = this.birthYear();
    if (year === null) return '';
    if (year < MIN_YEAR || year > this.maxYear)
      return `Escribe un año entre ${MIN_YEAR} y ${this.maxYear}.`;
    return '';
  });

  constructor() {
    inject(Seo).update({
      ...GIFTS_META,
      path: '/regalos-para-hinchas',
      image: '/og/regalos.jpg',
      imageAlt: 'Réplicas de balones de los Mundiales en caja de colección, para regalar',
      jsonLd: [
        breadcrumbSchema([
          { name: 'Inicio', path: '/' },
          { name: 'Regalos para hinchas', path: '/regalos-para-hinchas' },
        ]),
        faqSchema(GIFT_FAQ),
      ],
    });
  }

  protected onYear(event: Event): void {
    const value = (event.target as HTMLInputElement).value.trim();
    // Mientras escribe (menos de 4 cifras) no hay resultado ni error.
    if (!value || /^\d{1,3}$/.test(value)) this.birthYear.set(null);
    else this.birthYear.set(/^\d{4}$/.test(value) ? Number(value) : 0);
  }
}
