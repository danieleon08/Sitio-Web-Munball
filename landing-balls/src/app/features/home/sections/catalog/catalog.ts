import {
  ApplicationRef,
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Ball, BallEra } from '../../../../core/models/ball.model';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { BallCard } from '../../../../shared/ui/ball-card/ball-card';
import { Icon } from '../../../../shared/ui/icon/icon';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';
import { CollectionOffers } from './collection-offers/collection-offers';

type EraFilter = BallEra | 'todas';

interface PageLayout {
  /** Media query del tamaño de pantalla (la misma que usa catalog.css). */
  query: string;
  columns: number;
  rows: number;
}

/**
 * Tarjetas por página según la pantalla: en computador dos filas; en celular tres filas de un
 * balón. Los breakpoints y columnas coinciden con `.grid` en catalog.css.
 */
export const PAGE_LAYOUTS: readonly PageLayout[] = [
  { query: '(min-width: 1180px)', columns: 4, rows: 2 },
  { query: '(min-width: 900px)', columns: 3, rows: 2 },
  { query: '(min-width: 560px)', columns: 2, rows: 2 },
];
export const MOBILE_PAGE_SIZE = 3;
/** En el servidor no hay pantalla: se prerenderiza la página de escritorio (4 × 2). */
export const SSR_PAGE_SIZE = PAGE_LAYOUTS[0].columns * PAGE_LAYOUTS[0].rows;

/** Elemento de la paginación: número de página (desde 0) o `null` para los puntos suspensivos. */
export type PageItem = number | null;

/** Páginas visibles en la paginación: primera, última y vecinas de la actual. */
export function pageItems(current: number, count: number): PageItem[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  const pages = new Set([0, count - 1, current - 1, current, current + 1]);
  if (current <= 2) [1, 2, 3].forEach((page) => pages.add(page));
  if (current >= count - 3) [count - 4, count - 3, count - 2].forEach((page) => pages.add(page));
  const sorted = [...pages].filter((page) => page >= 0 && page < count).sort((a, b) => a - b);
  const items: PageItem[] = [];
  sorted.forEach((page, i) => {
    if (i > 0 && page - sorted[i - 1] > 1) items.push(null);
    items.push(page);
  });
  return items;
}

@Component({
  selector: 'app-catalog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BallCard, Icon, SectionHeading, CollectionOffers],
  templateUrl: './catalog.html',
  styleUrl: './catalog.css',
})
export class Catalog {
  private readonly catalog = inject(BallCatalog);
  private readonly injector = inject(Injector);
  private readonly appRef = inject(ApplicationRef);
  private readonly document = inject(DOCUMENT);
  private readonly section = viewChild.required<ElementRef<HTMLElement>>('section');
  private readonly top = viewChild.required<ElementRef<HTMLElement>>('top');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');

  protected readonly eras = this.catalog.eras;
  protected readonly total = this.catalog.all.length;
  protected readonly era = signal<EraFilter>('todas');
  protected readonly query = signal('');
  protected readonly results = computed(() => this.catalog.filter(this.era(), this.query()));

  /** Tarjetas por página (cambia con el tamaño de pantalla). */
  protected readonly pageSize = signal(SSR_PAGE_SIZE);
  /**
   * Página actual (desde 0). Vuelve a la primera al filtrar; si cambia el tamaño de página,
   * se queda en la que contiene el primer balón que se estaba viendo.
   */
  protected readonly page = linkedSignal<{ results: readonly Ball[]; size: number }, number>({
    source: () => ({ results: this.results(), size: this.pageSize() }),
    computation: (source, previous) => {
      if (!previous || previous.source.results !== source.results) return 0;
      return Math.floor((previous.value * previous.source.size) / source.size);
    },
  });
  protected readonly pageCount = computed(() =>
    Math.max(1, Math.ceil(this.results().length / this.pageSize())),
  );
  protected readonly visible = computed(() => {
    const start = this.page() * this.pageSize();
    return this.results().slice(start, start + this.pageSize());
  });
  protected readonly pages = computed(() => pageItems(this.page(), this.pageCount()));
  protected readonly progress = computed(() => (this.page() + 1) / this.pageCount());
  protected readonly resultLabel = computed(() => {
    const count = this.results().length;
    if (this.pageCount() > 1) {
      const start = this.page() * this.pageSize() + 1;
      const end = start + this.visible().length - 1;
      return `Mostrando ${start}–${end} de ${count} balones`;
    }
    return count === 1 ? '1 balón' : `${count} balones`;
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const view = this.document.defaultView;
      if (typeof view?.matchMedia !== 'function') return;
      const queries = PAGE_LAYOUTS.map((layout) => view.matchMedia(layout.query));
      const sync = () => {
        const index = queries.findIndex((query) => query.matches);
        const layout = PAGE_LAYOUTS[index];
        this.pageSize.set(layout ? layout.columns * layout.rows : MOBILE_PAGE_SIZE);
      };
      sync();
      queries.forEach((query) => query.addEventListener('change', sync));
      destroyRef.onDestroy(() =>
        queries.forEach((query) => query.removeEventListener('change', sync)),
      );
    });
  }

  protected setEra(era: EraFilter): void {
    if (era === this.era()) return;
    this.morph(() => this.era.set(era));
  }

  /** La búsqueda cambia sin transición: así lo que se escribe aparece al instante. */
  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  /** Cambia de página y, si el inicio de la grilla quedó arriba, la trae a la vista. */
  protected goTo(page: number): void {
    const target = Math.min(Math.max(page, 0), this.pageCount() - 1);
    if (target === this.page()) return;
    this.morph(() => this.page.set(target), true);
  }

  /** Limpia filtros. El botón desaparece, así que el foco vuelve al buscador. */
  protected clear(): void {
    this.query.set('');
    this.era.set('todas');
    afterNextRender(() => this.search()?.nativeElement.focus(), { injector: this.injector });
  }

  /**
   * Aplica un cambio de la grilla con una View Transition: las tarjetas que siguen se deslizan
   * a su nuevo lugar, las que salen se desvanecen y las nuevas entran en cascada.
   * Sin soporte del navegador o con movimiento reducido, el cambio es inmediato.
   */
  private morph(update: () => void, revealTop = false): void {
    const doc = this.document;
    const apply = () => {
      update();
      // Renderiza ya el estado nuevo para que la transición lo capture.
      this.appRef.tick();
      if (revealTop) this.revealTop();
    };
    const reduce = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (typeof doc.startViewTransition !== 'function' || reduce) {
      apply();
      return;
    }
    const root = doc.documentElement;
    const section = this.section().nativeElement;
    root.classList.add('catalog-morph');
    section.classList.add('is-morphing');
    const transition = doc.startViewTransition(apply);
    transition.finished.finally(() => {
      root.classList.remove('catalog-morph');
      section.classList.remove('is-morphing');
    });
  }

  /** Lleva el contador de resultados al borde superior si quedó fuera de la vista. */
  private revealTop(): void {
    const top = this.top().nativeElement;
    if (top.getBoundingClientRect().top < 0) {
      top.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }
}
