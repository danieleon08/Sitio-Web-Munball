import { RenderMode, ServerRoute } from '@angular/ssr';
import { BALLS } from './core/data/balls.data';

export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  // QR / NFC de la caja de colección: estática, así abre al instante en el celular.
  { path: 'coleccion', renderMode: RenderMode.Prerender },
  {
    // Una página estática por balón: rápida y lista para Google y las IA.
    path: 'detail/:mundial',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      BALLS.map((ball) => ({ mundial: `mundial-${ball.worldCup.year}` })),
  },
  // Dirección anterior de las fichas (/balon/:slug): redirección permanente a /detail/:mundial.
  { path: 'balon/:slug', renderMode: RenderMode.Server, status: 301 },
  {
    // Ficha del dueño (NFC): estática, así abre al instante en el celular.
    path: 'detail/:mundial/info',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () =>
      BALLS.map((ball) => ({ mundial: `mundial-${ball.worldCup.year}` })),
  },
  { path: 'regalos-para-hinchas', renderMode: RenderMode.Prerender },
  // Ruta interna de imágenes: solo se usa en el navegador del script `npm run og`.
  { path: 'og/:slug', renderMode: RenderMode.Client },
  // Ruta interna de fotos de balones: solo se usa en el navegador del script `npm run balls`.
  { path: 'render/balon/:slug', renderMode: RenderMode.Client },
  // Rutas desconocidas: se renderizan en el servidor para responder con 404.
  { path: '**', renderMode: RenderMode.Server, status: 404 },
];
