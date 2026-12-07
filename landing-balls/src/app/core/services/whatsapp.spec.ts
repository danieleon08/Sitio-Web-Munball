import { TestBed } from '@angular/core/testing';
import { collectionById, presentationById } from '../config/presentations';
import { SITE } from '../config/site.config';
import { BallCatalog } from './ball-catalog';
import { WhatsApp } from './whatsapp';

function messageOf(link: string): string {
  return new URL(link).searchParams.get('text') ?? '';
}

describe('WhatsApp', () => {
  let whatsapp: WhatsApp;
  let catalog: BallCatalog;

  beforeEach(() => {
    whatsapp = TestBed.inject(WhatsApp);
    catalog = TestBed.inject(BallCatalog);
  });

  it('apunta al número configurado', () => {
    expect(whatsapp.general().startsWith(`https://wa.me/${SITE.contact.whatsapp}?text=`)).toBe(
      true,
    );
  });

  it('incluye el balón, el Mundial, la presentación y su precio', () => {
    const ball = catalog.bySlug('brasil-2014-brazuca')!;
    const text = messageOf(whatsapp.forBall(ball, presentationById('acrilico')));
    expect(text).toContain('Brazuca');
    expect(text).toContain('Brasil 2014');
    expect(text).toContain('caja de acrílico con soporte');
    expect(text).toMatch(/55\.000/);
  });

  it('sin presentación, menciona las dos opciones', () => {
    const text = messageOf(whatsapp.forBall(catalog.all[0]));
    expect(text).toMatch(/39\.500/);
    expect(text).toMatch(/55\.000/);
  });

  it('arma el pedido del formulario y omite el mensaje vacío', () => {
    const text = messageOf(whatsapp.forOrder({ name: ' Ana ', city: 'Cali', message: '  ' }));
    expect(text).toContain('Soy Ana, de Cali.');
    expect(text.split('\n')).toHaveLength(3);
  });

  it('agrega la presentación al pedido del formulario', () => {
    const text = messageOf(
      whatsapp.forOrder({ name: 'Ana', city: 'Cali', presentation: presentationById('plastico') }),
    );
    expect(text).toContain('Presentación: Caja de plástico transparente');
  });

  it('arma el pedido de cada colección con su precio', () => {
    const wood = messageOf(whatsapp.forCollection(collectionById('madera')));
    expect(wood).toContain('caja de colección de madera');
    expect(wood).toContain('obsequio');
    expect(wood).toMatch(/845\.000/);
    const acrylic = messageOf(whatsapp.forCollection(collectionById('acrilico')));
    expect(acrylic).toContain('caja de acrílico');
    expect(acrylic).toMatch(/1\.150\.000/);
    expect(acrylic).not.toContain('obsequio');
  });
});
