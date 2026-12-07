// Genera las imágenes para compartir (Open Graph) en public/og/ a partir de la ruta /og/:slug.
//
// Uso:   npm run build && npm run og
// Luego: npm run build (para que las imágenes nuevas entren en dist/)
//
// Requiere Google Chrome o Microsoft Edge instalado. Ruta personalizada: CHROME_PATH=...
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const serverEntry = join(root, 'dist/landing-balls/server/server.mjs');
const outDir = join(root, 'public/og');
const PORT = 4791;
const BASE = `http://localhost:${PORT}`;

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
  const pages = [...sitemap.matchAll(/<loc>[^<]*(\/detail\/mundial-\d{4})<\/loc>/g)].map((match) => match[1]);
  const slugs = [];
  for (const page of pages) {
    const html = await (await fetch(`${BASE}${page}`)).text();
    const slug = html.match(/property="og:image" content="[^"]*\/og\/([^"/]+)\.jpg"/)?.[1];
    if (slug) slugs.push(slug);
  }
  return slugs;
}

async function waitFor(check, label, tries = 60) {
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

mkdirSync(outDir, { recursive: true });
const server = spawn(process.execPath, [serverEntry], {
  env: { ...process.env, PORT: String(PORT) },
  stdio: 'ignore',
});
const profile = mkdtempSync(join(tmpdir(), 'futgallery-og-'));
const debugPort = 9333;
const chrome = spawn(
  chromePath,
  ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`, 'about:blank'],
  { stdio: 'ignore' },
);

let exitCode = 0;
try {
  const sitemap = await waitFor(async () => {
    const res = await fetch(`${BASE}/sitemap.xml`);
    return res.ok ? res.text() : null;
  }, 'el servidor SSR');
  const ballSlugs = await ballSlugsFrom(sitemap);
  const jobs = [
    { slug: 'logo', width: 512, height: 512 },
    { slug: 'general', width: 1200, height: 630 },
    { slug: 'regalos', width: 1200, height: 630 },
    ...ballSlugs.map((slug) => ({ slug, width: 1200, height: 630 })),
  ];

  const targets = await waitFor(async () => (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json(), 'Chrome');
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
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

  await send('Page.enable');
  for (const job of jobs) {
    await send('Emulation.setDeviceMetricsOverride', { width: job.width, height: job.height, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: `${BASE}/og/${job.slug}` });
    await waitFor(
      () =>
        evaluate(
          `!!document.querySelector('[data-og-ready]') && [...document.images].every((img) => img.complete && img.naturalWidth > 0) && document.fonts.ready.then(() => true)`,
        ),
      `/og/${job.slug}`,
    );
    await sleep(300);
    // Logo en PNG (transparencia y nitidez); imágenes para compartir en JPEG (más livianas).
    const format = job.slug === 'logo' ? 'png' : 'jpeg';
    const shot = await send('Page.captureScreenshot', {
      format,
      ...(format === 'jpeg' ? { quality: 86 } : {}),
      clip: { x: 0, y: 0, width: job.width, height: job.height, scale: 1 },
    });
    const file = `${job.slug}.${format === 'png' ? 'png' : 'jpg'}`;
    writeFileSync(join(outDir, file), Buffer.from(shot.result.data, 'base64'));
    console.log(`✔ public/og/${file}`);
  }
  ws.close();
  console.log(`\n${jobs.length} imágenes generadas. Ejecuta npm run build para incluirlas en dist/.`);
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
