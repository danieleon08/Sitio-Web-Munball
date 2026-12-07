import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PRESENTATIONS, PresentationId } from '../../../../core/config/presentations';
import { SITE } from '../../../../core/config/site.config';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { BallLoader } from '../../../../shared/ui/ball-loader/ball-loader';
import { CollectorBox } from '../../../../shared/ui/collector-box/collector-box';
import { Icon } from '../../../../shared/ui/icon/icon';
import { Presentation3d } from '../../../../shared/ui/presentation-3d/presentation-3d';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';

/** Sección "Presentaciones": las dos cajas en que se vende cada balón. */
@Component({
  selector: 'app-collector-box-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CollectorBox, BallLoader, Icon, SectionHeading, CopPipe, Presentation3d],
  templateUrl: './collector-box-section.html',
  styleUrl: './collector-box-section.css',
})
export class CollectorBoxSection {
  private readonly catalog = inject(BallCatalog);
  protected readonly presentations = PRESENTATIONS;
  protected readonly ballSize = SITE.ballSize;
  /** Balón que se muestra dentro de las cajas de ejemplo. */
  protected readonly ball = this.catalog.bySlug('argentina-1978-tango') ?? this.catalog.all[0];

  /** Presentaciones cuyo modelo 3D ya está en pantalla (se retira su indicador de carga). */
  private readonly ready = signal<ReadonlySet<PresentationId>>(new Set());
  /** Presentaciones sin 3D disponible (sin WebGL o con error): muestran la ilustración. */
  private readonly failed = signal<ReadonlySet<PresentationId>>(new Set());

  protected isReady(id: PresentationId): boolean {
    return this.ready().has(id);
  }

  protected hasFailed(id: PresentationId): boolean {
    return this.failed().has(id);
  }

  protected markReady(id: PresentationId): void {
    this.ready.update((set) => new Set(set).add(id));
  }

  protected markFailed(id: PresentationId): void {
    this.failed.update((set) => new Set(set).add(id));
  }
}
