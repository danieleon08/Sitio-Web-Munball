import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import compression from 'compression';
import express from 'express';
import { join } from 'node:path';
import { buildLlmsTxt, buildSitemap } from './app/core/seo/site-files';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Compresión gzip/brotli de todas las respuestas (HTML renderizado, JS, CSS, SVG, sitemap...).
 * Las imágenes y fuentes ya vienen comprimidas y el middleware las deja pasar tal cual.
 */
app.use(compression());

/**
 * Archivos para buscadores e IA, generados desde el catálogo (src/app/core/seo/site-files.ts).
 * robots.txt es estático y vive en public/.
 */
const sitemap = buildSitemap();
const llmsTxt = buildLlmsTxt();

app.get('/sitemap.xml', (_req, res) => {
  res.type('application/xml').set('Cache-Control', 'public, max-age=3600').send(sitemap);
});

app.get('/llms.txt', (_req, res) => {
  res.type('text/markdown; charset=utf-8').set('Cache-Control', 'public, max-age=3600').send(llmsTxt);
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
