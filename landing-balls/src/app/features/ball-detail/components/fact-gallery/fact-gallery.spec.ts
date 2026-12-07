import { TestBed } from '@angular/core/testing';
import { BALLS } from '../../../../core/data/balls.data';
import { FACT_MEDIA } from '../../../../core/data/fact-media.data';
import { BallCatalog } from '../../../../core/services/ball-catalog';
import { FactGallery } from './fact-gallery';

describe('FactGallery (datos curiosos en carrusel)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [FactGallery] }).compileComponents();
  });

  function render(slug: string): HTMLElement {
    const ball = TestBed.inject(BallCatalog).bySlug(slug);
    if (!ball) throw new Error(`No existe el balón ${slug}`);
    const fixture = TestBed.createComponent(FactGallery);
    fixture.componentRef.setInput('ball', ball);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('deja en el HTML cada dato con su título, su foto (con alt) y su texto', () => {
    const ball = BALLS.find((b) => b.slug === 'brasil-2014-brazuca')!;
    const el = render(ball.slug);
    expect(el.querySelector('h2')?.textContent).toContain('Datos curiosos');
    const cards = [...el.querySelectorAll('.cards li')];
    expect(cards.length).toBe(ball.facts.length);
    cards.forEach((card, i) => {
      const img = card.querySelector('img');
      expect(card.querySelector('h3')?.textContent?.trim()).toBeTruthy();
      expect(img?.getAttribute('src')).toBe(`/facts/${ball.slug}-${i}.webp`);
      expect(img?.getAttribute('alt')?.length).toBeGreaterThan(10);
      expect(card.querySelector('figcaption')?.textContent?.trim()).toBe(ball.facts[i]);
    });
  });

  it('acredita cada foto con su autor, su licencia y el enlace a Wikimedia Commons', () => {
    const el = render('francia-1998-tricolore');
    const credits = [...el.querySelectorAll('.credits li')];
    expect(credits.length).toBe(3);
    for (const credit of credits) {
      const source = credit.querySelector<HTMLAnchorElement>(
        'a[href^="https://commons.wikimedia.org/"]',
      );
      expect(source?.textContent).toContain('Wikimedia Commons');
      expect(credit.textContent).toMatch(/foto de .+,/);
    }
  });

  it('sin WebGL ni navegador, la galería en HTML queda visible y desplazable con teclado', () => {
    const el = render('francia-1998-tricolore');
    const list = el.querySelector('.cards');
    expect(list?.classList).not.toContain('visually-hidden');
    expect(list?.getAttribute('tabindex')).toBe('0');
    expect(el.querySelector('.controls')).toBeNull();
  });
});

describe('FACT_MEDIA (fotos de los datos curiosos)', () => {
  it('cada balón tiene una foto por dato, con crédito y licencia libre', () => {
    for (const ball of BALLS) {
      const media = FACT_MEDIA[ball.slug] ?? [];
      expect(media.length, ball.slug).toBe(ball.facts.length);
      for (const item of media) {
        expect(item.title.length, item.image.src).toBeGreaterThan(2);
        expect(item.image.alt.length, item.image.src).toBeGreaterThan(10);
        expect(item.image.credit.author, item.image.src).toBeTruthy();
        expect(item.image.credit.license, item.image.src).toMatch(
          /^(Dominio público|CC0|CC BY(-SA)? \d\.\d)/,
        );
        expect(item.image.credit.sourceUrl).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
      }
    }
  });
});
