import { inject } from '@angular/core';
import { Routes } from '@angular/router';
import { BallCatalog, ballPath } from './core/services/ball-catalog';
import { Home } from './features/home/home';

export const routes: Routes = [
  { path: '', component: Home },
  {
    // QR y chip NFC de la placa de la caja de colección: la página de inicio con la colección en 3D
    // ya abierta. Va impresa en la caja: no cambiarla. Canonical a `/` (misma página).
    path: 'coleccion',
    component: Home,
    data: { showcase: true },
  },
  {
    // Ficha de un balón, con precios y pedido. `:mundial` es `mundial-2014`, etc.
    path: 'detail/:mundial',
    loadComponent: () => import('./features/ball-detail/ball-detail').then((m) => m.BallDetail),
  },
  {
    // Ficha del dueño (sticker NFC de la caja de acrílico): sin precios ni compra.
    // No indexable: el contenido ya está en /detail/:mundial.
    path: 'detail/:mundial/info',
    loadComponent: () => import('./features/ball-owner/ball-owner').then((m) => m.BallOwner),
  },
  {
    // Dirección anterior de las fichas: lleva a la nueva para no romper enlaces ya compartidos.
    path: 'balon/:slug',
    redirectTo: ({ params }) => {
      const ball = inject(BallCatalog).bySlug(params['slug']);
      return ball ? ballPath(ball) : `/detail/${params['slug']}`;
    },
  },
  {
    path: 'regalos-para-hinchas',
    loadComponent: () => import('./features/gifts/gifts').then((m) => m.Gifts),
  },
  {
    // Interna: genera las imágenes para compartir (npm run og). No indexable.
    path: 'og/:slug',
    loadComponent: () => import('./features/og-card/og-card').then((m) => m.OgCard),
  },
  {
    // Interna: fotografía cada balón para el catálogo (npm run balls). No indexable.
    path: 'render/balon/:slug',
    loadComponent: () =>
      import('./features/ball-snapshot/ball-snapshot').then((m) => m.BallSnapshot),
  },
  {
    path: '**',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
