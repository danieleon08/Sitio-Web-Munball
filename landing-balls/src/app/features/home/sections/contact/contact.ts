import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import {
  PRESENTATIONS,
  PresentationId,
  presentationById,
} from '../../../../core/config/presentations';
import { SITE, STORE_MAPS_URL } from '../../../../core/config/site.config';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { WhatsApp } from '../../../../core/services/whatsapp';
import { CopPipe } from '../../../../shared/pipes/cop.pipe';
import { Icon } from '../../../../shared/ui/icon/icon';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';

/** Obligatorio y no solo espacios. */
export function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return control.value?.trim() ? null : { required: true };
}

/** Evita abrir WhatsApp dos veces por un doble clic. */
const RESUBMIT_GUARD_MS = 1500;

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, Icon, SectionHeading, CopPipe],
  templateUrl: './contact.html',
  styleUrl: './contact.css',
})
export class Contact {
  private readonly whatsapp = inject(WhatsApp);
  private readonly catalog = inject(BallCatalog);
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);
  private readonly formEl = viewChild.required<ElementRef<HTMLFormElement>>('formEl');
  private lastSubmit = 0;

  protected readonly site = SITE;
  protected readonly mapsUrl = STORE_MAPS_URL;
  protected readonly balls = this.catalog.all;
  protected readonly presentations = PRESENTATIONS;
  protected readonly generalLink = this.whatsapp.general();
  protected readonly submitted = signal(false);
  /** Enlace generado tras enviar, por si el navegador bloqueó la pestaña nueva. */
  protected readonly sentLink = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', [notBlank, Validators.maxLength(60)]],
    city: ['', [notBlank, Validators.maxLength(60)]],
    ball: [''],
    presentation: ['' as PresentationId | ''],
    message: ['', Validators.maxLength(500)],
  });

  constructor() {
    // Si el usuario edita después de enviar, el enlace anterior ya no corresponde.
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      if (this.sentLink()) this.sentLink.set(null);
    });
  }

  protected showError(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted());
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      // Lleva el foco al primer campo con error: el lector de pantalla lee su mensaje.
      const first = (['name', 'city', 'message'] as const).find((key) => this.form.controls[key].invalid);
      if (first) this.focus(`#contact-${first}`);
      return;
    }

    const now = Date.now();
    if (now - this.lastSubmit < RESUBMIT_GUARD_MS) return;
    this.lastSubmit = now;

    const { name, city, ball, presentation, message } = this.form.getRawValue();
    const link = this.whatsapp.forOrder({
      name,
      city,
      message,
      ball: ball ? this.catalog.bySlug(ball) : undefined,
      presentation: presentation ? presentationById(presentation) : undefined,
    });
    this.document.defaultView?.open(link, '_blank', 'noopener');
    this.sentLink.set(link);
  }

  protected reset(): void {
    this.form.reset();
    this.submitted.set(false);
    this.sentLink.set(null);
    // El botón "Hacer otro pedido" desaparece: el foco vuelve al primer campo.
    afterNextRender(() => this.focus('#contact-name'), { injector: this.injector });
  }

  private focus(selector: string): void {
    this.formEl().nativeElement.querySelector<HTMLElement>(selector)?.focus();
  }
}
