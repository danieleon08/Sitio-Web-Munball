import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SITE } from '../../../../core/config/site.config';
import { Ball } from '../../../../core/models/ball.model';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { BallArt } from '../../../../shared/ui/ball-art/ball-art';
import { SectionHeading } from '../../../../shared/ui/section-heading/section-heading';

/** Años que se muestran en la repisa de "Nosotros": la evolución del balón. */
const SHELF_YEARS = [1930, 1958, 1970, 1986, 2010, 2026];

@Component({
  selector: 'app-about',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BallArt, SectionHeading],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About {
  protected readonly site = SITE;
  protected readonly shelf: Ball[] = inject(BallCatalog).all.filter((ball) =>
    SHELF_YEARS.includes(ball.worldCup.year),
  );

  protected readonly values = [
    {
      title: 'Fieles al original',
      text: 'Respetamos colores, paneles y gráficos de cada balón. Si no se parece al que rodó en la cancha, no entra a la colección.',
    },
    {
      title: 'Historia en cada balón',
      text: 'Cada balón tiene su ficha en este sitio: el Mundial, la final, el goleador y las anécdotas que lo hicieron especial.',
    },
    {
      title: 'Hecho para regalar',
      text: 'Una caja que se ve bien en una repisa, en una oficina o envuelta para el hincha más grande de la familia.',
    },
  ];
}
