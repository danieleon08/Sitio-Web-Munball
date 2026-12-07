// Genera las fotos de los balones (catálogo, portada, fichas…) en public/balls/ a partir
// de su modelo 3D, usando la ruta interna /render/balon/:slug. También hornea las texturas
// (color y relieve) que usa la caja de colección en 3D, en public/balls/textures/, incluido el
// balón de obsequio (slug "obsequio").
//
// Uso:   npm run build && npm run balls
// Luego: npm run build (para que las imágenes nuevas entren en dist/) y, si quieres
//        actualizar también las imágenes para compartir, npm run og.
//
// Requiere Google Chrome o Microsoft Edge instalado. Ruta personalizada: CHROME_PATH=...
// Si pasas slugs como argumentos, solo genera esos: npm run balls -- chile-1962-crack
// Solo las texturas de la caja de colección: npm run balls -- --texturas
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const serverEntry = join(root, 'dist/landing-balls/server/server.mjs');
const outDir = join(root, 'public/balls');
const textureDir = join(outDir, 'textures');
/** Balón de obsequio de la caja de colección: solo tiene texturas, no foto de catálogo. */
const GIFT_SLUG = 'obsequio';
const PORT = 4792;
const BASE = `http://localhost:${PORT}`;
/** Tamaños generados: la foto grande y una reducida para tarjetas y miniaturas. */
const SIZES = [768, 384];

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Slugs de los balones: cada ficha del sitemap (/detail/mundial-AAAA) apunta a su imagen /og/<slug>.jpg. */
async function ballSlugsFrom(sitemap) {
  const pages = [...sitemap.matchAll(/<loc>[^<]*(\/detail\/mundial-\d{4})<\/loc>/g)].map(
    (match) => match[1],
  );
  const slugs = [];
  for (const page of pages) {
    const html = await (await fetch(`${BASE}${page}`)).text();
    const slug = html.match(/property="og:image" content="[^"]*\/og\/([^"/]+)\.jpg"/)?.[1];
    if (slug) slugs.push(slug);
  }
  return slugs;
}

async function waitFor(check, label, tries = 120) {
  for (let i = 0; i < tries; i++) {
    try {
      const value = await check();
      if (value) return value;
    } catch {
      /* reintento */
    }
    await sleep(250);
  }
  throw new Error(`Tiempo agotado esperando ${label}`);
}

if (!existsSync(serverEntry)) {
  console.error('No existe dist/. Ejecuta primero: npm run build');
  process.exit(1);
}
const chromePath = CHROME_CANDIDATES.find((path) => existsSync(path));
if (!chromePath) {
  console.error('No encontré Chrome ni Edge. Define CHROME_PATH con la ruta del navegador.');
  process.exit(1);
}

mkdirSync(textureDir, { recursive: true });
const server = spawn(process.execPath, [serverEntry], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});
const profile = mkdtempSync(join(tmpdir(), 'futgallery-balls-'));
const debugPort = 9334;
// WebGL por software (SwiftShader): funciona igual con o sin tarjeta gráfica.
const chrome = spawn(
  chromePath,
  [
    '--headless=new',
    '--hide-scrollbars',
    '--enable-unsafe-swiftshader',
    '--use-angle=swiftshader',
    '--ignore-gpu-blocklist',
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${profile}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

let exitCode = 0;
try {
  const sitemap = await waitFor(async () => {
    const res = await fetch(`${BASE}/sitemap.xml`);
    return res.ok ? res.text() : null;
  }, 'el servidor SSR');
  const all = await ballSlugsFrom(sitemap);
  const args = process.argv.slice(2);
  /** `--texturas`: solo hornea las texturas, sin volver a generar las fotos del catálogo. */
  const onlyTextures = args.includes('--texturas');
  const requested = args.filter((arg) => !arg.startsWith('--'));
  const slugs = requested.length ? all.filter((slug) => requested.includes(slug)) : all;

  const targets = await waitFor(
    async () => (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(),
    'Chrome',
  );
  const page = targets.find((target) => target.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => ws.addEventListener('open', resolve, { once: true }));
  let id = 0;
  const pending = new Map();
  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    }
  });
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      const mid = ++id;
      pending.set(mid, resolve);
      ws.send(JSON.stringify({ id: mid, method, params }));
    });
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result
      ?.result?.value;

  await send('Page.enable');
  for (const slug of onlyTextures ? [] : slugs) {
    await send('Page.navigate', { url: `${BASE}/render/balon/${slug}` });
    await waitFor(
      () => evaluate(`!!document.querySelector('canvas[data-ready]')`),
      `/render/balon/${slug}`,
    );
    const images = await evaluate(`(() => {
      const source = document.querySelector('canvas[data-ready]');
      return ${JSON.stringify(SIZES)}.map((size) => {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(source, 0, 0, size, size);
        return canvas.toDataURL('image/webp', 0.9);
      });
    })()`);
    SIZES.forEach((size, i) => {
      const file = i === 0 ? `${slug}.webp` : `${slug}-${size}.webp`;
      writeFileSync(join(outDir, file), Buffer.from(images[i].split(',')[1], 'base64'));
    });
    console.log(`✔ public/balls/${slug}.webp`);
  }
  // Texturas horneadas para la caja de colección (más el balón de obsequio).
  const textureSlugs = requested.length
    ? [...slugs, ...requested.filter((slug) => slug === GIFT_SLUG)]
    : [...slugs, GIFT_SLUG];
  for (const slug of textureSlugs) {
    for (const kind of ['color', 'normal']) {
      await send('Page.navigate', { url: `${BASE}/render/balon/${slug}?textura=${kind}` });
      await waitFor(
        () => evaluate(`!!document.querySelector('canvas[data-ready]')`),
        `${slug} (${kind})`,
      );
      const quality = kind === 'color' ? 0.88 : 0.92;
      const data = await evaluate(
        `document.querySelector('canvas[data-ready]').toDataURL('image/webp', ${quality})`,
      );
      writeFileSync(
        join(textureDir, `${slug}-${kind}.webp`),
        Buffer.from(data.split(',')[1], 'base64'),
      );
    }
    console.log(`✔ public/balls/textures/${slug}-{color,normal}.webp`);
  }

  ws.close();
  console.log(
    `\n${slugs.length} balones generados. Ejecuta npm run build para incluirlos en dist/.`,
  );
} catch (error) {
  console.error(error);
  exitCode = 1;
} finally {
  chrome.kill();
  server.kill();
  await sleep(300);
  rmSync(profile, { recursive: true, force: true });
}
process.exit(exitCode);
