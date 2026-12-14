import { routes } from '../../app.routes';
import { serverRoutes } from '../../app.routes.server';
import { FAQ_ITEMS } from '../../features/home/sections/faq/faq';
import { COLLECTIONS, PRESENTATIONS, collectionById, presentationById } from './presentations';
import { SITE } from './site.config';

describe('Presentaciones, colección y contacto', () => {
  it('la caja plástica trae código QR (sin chip) y la de acrílico, chip NFC y QR', () => {
    const plastic = presentationById('plastico');
    const acrylic = presentationById('acrilico');
    expect(plastic.includes.join(' ')).toMatch(/código QR/i);
    expect(plastic.includes.join(' ')).not.toMatch(/NFC/);
    expect(plastic.datasheet.label).toMatch(/QR/);
    expect(acrylic.includes.join(' ')).toMatch(/NFC/);
    expect(acrylic.datasheet.detail).toMatch(/NFC/);
  });

  it('la caja de colección cuesta $349.500 y su placa trae QR y NFC hacia la colección', () => {
    const wood = collectionById('madera');
    expect(wood.price).toBe(349_500);
    expect(wood.giftBall).toBe(true);
    expect(wood.includes.join(' ')).toMatch(/QR y chip NFC/);
    expect(wood.description).toMatch(/3D/);
    expect(COLLECTIONS.length).toBe(2);
    expect(PRESENTATIONS.length).toBe(2);
  });

  it('/coleccion abre la página de inicio con la colección en 3D y es estática', () => {
    const route = routes.find((item) => item.path === 'coleccion');
    expect(route?.data?.['showcase']).toBe(true);
    expect(route?.component).toBe(routes.find((item) => item.path === '')?.component);
    expect(serverRoutes.find((item) => item.path === 'coleccion')?.renderMode).toBe(
      serverRoutes.find((item) => item.path === '')?.renderMode,
    );
  });

  it('las preguntas frecuentes explican qué pasa si un balón no está en stock', () => {
    const stock = FAQ_ITEMS.find((item) => /stock/.test(item.question));
    expect(stock?.answer).toMatch(/50 %.*50 %/);
  });

  it('el Instagram apunta al perfil confirmado', () => {
    expect(SITE.contact.instagram).toBe('_futgallery_');
    expect(SITE.contact.instagramUrl).toBe('https://www.instagram.com/_futgallery_');
  });
});
