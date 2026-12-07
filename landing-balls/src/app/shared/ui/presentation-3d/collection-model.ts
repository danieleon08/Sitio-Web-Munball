import * as THREE from 'three';
import { Ball } from '../../../core/models/ball.model';
import { BRAND_COLORS } from '../../../core/config/brand';
import { SITE } from '../../../core/config/site.config';
import { BALL_RADIUS, createBallMeshAsync } from './ball-model';
import { BallDesign, GIFT_BALL_DESIGN, GIFT_BALL_SLUG, designFor } from './ball-designs';
import { loadBallTextures } from './ball-textures';
import { drawFlag, parseFinal } from './label-card';
import { slab } from './presentation-model';

/**
 * Colección completa en su caja de colección de madera, construida a partir de la foto del producto:
 * mueble de MDF cortado con láser (cantos tostados), 4 repisas de 6 casillas sin divisiones y,
 * al frente de cada repisa, la placa de cada Mundial con sede, año, campeón y finalistas.
 * Los Mundiales van en orden de izquierda a derecha y de arriba abajo; la última casilla
 * es el balón de obsequio.
 *
 * Unidades: el balón mide 1 de diámetro (≈ 8 cm), como en `presentation-model.ts`.
 */

const COLUMNS = 6;
const ROWS = 4;
/** Ancho de cada casilla. */
const CELL = 1.14;
/** Alto del listón frontal con las placas. */
const LIP = 0.3;
/** Aire sobre el balón hasta la repisa de arriba. */
const HEADROOM = 0.1;
/** Espesor del MDF. */
const BOARD = 0.05;
/** Profundidad del mueble. */
const DEPTH = 1.12;

const ROW_HEIGHT = LIP + 2 * BALL_RADIUS + HEADROOM;
const INNER_WIDTH = COLUMNS * CELL;
const WIDTH = INNER_WIDTH + 2 * BOARD;
const HEIGHT = BOARD + ROWS * ROW_HEIGHT + BOARD;

const FONT = 'Arial, "Helvetica Neue", Helvetica, sans-serif';

/** Placa vacía de la casilla de obsequio. */
export interface GiftSlot {
  label: string;
}

export async function buildCollection(
  balls: readonly Ball[],
  renderer: THREE.WebGLRenderer,
): Promise<THREE.Object3D> {
  const group = new THREE.Group();
  group.name = 'caja-de-coleccion-madera';
  const disposers: (() => void)[] = [];
  group.userData['dispose'] = () => disposers.forEach((dispose) => dispose());

  buildCabinet(group, renderer);

  const slots: (Ball | GiftSlot)[] = [...balls.slice(0, COLUMNS * ROWS - 1), { label: 'Obsequio' }];
  // Una sola esfera para los 24 balones; las texturas horneadas se descargan en paralelo.
  const sphere = new THREE.SphereGeometry(BALL_RADIUS, 72, 48);
  const meshes = await Promise.all(
    slots.map((slot) => ballMesh(slot, sphere, renderer, disposers)),
  );
  slots.forEach((slot, index) => {
    const column = index % COLUMNS;
    const row = ROWS - 1 - Math.floor(index / COLUMNS);
    const x = -INNER_WIDTH / 2 + CELL * (column + 0.5);
    const shelfTop = BOARD + row * ROW_HEIGHT + LIP;
    const mesh = meshes[index];
    mesh.position.set(x, shelfTop + BALL_RADIUS, 0.02);
    group.add(mesh, plaque(slot, x, shelfTop, renderer));
  });
  return group;
}

/**
 * Balón de una casilla con sus texturas horneadas (`npm run balls`). Si no están publicadas,
 * se hornean en vivo con el shader del balón, que es más lento pero da el mismo resultado.
 */
async function ballMesh(
  slot: Ball | GiftSlot,
  sphere: THREE.SphereGeometry,
  renderer: THREE.WebGLRenderer,
  disposers: (() => void)[],
): Promise<THREE.Mesh> {
  const design: BallDesign = 'slug' in slot ? designFor(slot) : GIFT_BALL_DESIGN;
  const slug = 'slug' in slot ? slot.slug : GIFT_BALL_SLUG;
  let mesh: THREE.Mesh;
  try {
    const { map, normalMap } = await loadBallTextures(slug, renderer);
    mesh = new THREE.Mesh(
      sphere,
      new THREE.MeshPhysicalMaterial({
        map,
        normalMap,
        roughness: design.finish.roughness,
        metalness: 0,
        clearcoat: design.finish.clearcoat,
        clearcoatRoughness: 0.3,
      }),
    );
  } catch {
    const baked = await createBallMeshAsync(design, renderer, {
      colorWidth: 512,
      detailWidth: 256,
      segments: [72, 48],
    });
    disposers.push(baked.dispose);
    mesh = baked.mesh;
  }
  const [viewX, viewY] = design.view ?? [0, 0];
  mesh.rotation.set(viewX - 0.08, viewY, 0);
  return mesh;
}

// ---------------------------------------------------------------------------
// Mueble
// ---------------------------------------------------------------------------

/** Veta del MDF claro: fibras finas horizontales y algo de ruido. */
function woodTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#c9a36f';
  ctx.fillRect(0, 0, 512, 512);
  let seed = 11;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 900; i++) {
    const y = random() * 512;
    const light = random() > 0.5;
    ctx.strokeStyle = light
      ? `rgba(236, 206, 160, ${0.08 + random() * 0.12})`
      : `rgba(120, 82, 42, ${0.05 + random() * 0.1})`;
    ctx.lineWidth = 0.5 + random() * 1.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (random() - 0.5) * 6, 340, y + (random() - 0.5) * 6, 512, y);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function buildCabinet(group: THREE.Group, renderer: THREE.WebGLRenderer): void {
  const grain = woodTexture(renderer);
  const face = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.82, metalness: 0 });
  // Canto cortado con láser: más oscuro, como en la foto.
  const edge = new THREE.MeshStandardMaterial({ color: '#6d4a2a', roughness: 0.9 });
  const back = new THREE.MeshStandardMaterial({
    map: grain,
    color: '#d9c3a0',
    roughness: 0.85,
  });

  const add = (size: THREE.Vector3, position: THREE.Vector3, material = face) => {
    const mesh = slab(size, material, edge);
    mesh.position.copy(position);
    group.add(mesh);
  };

  const backZ = -DEPTH / 2 + BOARD / 2;
  // Fondo, laterales, piso y techo.
  add(
    new THREE.Vector3(INNER_WIDTH, HEIGHT - 2 * BOARD, BOARD),
    new THREE.Vector3(0, HEIGHT / 2, backZ),
    back,
  );
  for (const side of [-1, 1]) {
    add(
      new THREE.Vector3(BOARD, HEIGHT, DEPTH),
      new THREE.Vector3(side * (WIDTH / 2 - BOARD / 2), HEIGHT / 2, 0),
    );
  }
  add(new THREE.Vector3(INNER_WIDTH, BOARD, DEPTH), new THREE.Vector3(0, BOARD / 2, 0));
  add(new THREE.Vector3(INNER_WIDTH, BOARD, DEPTH), new THREE.Vector3(0, HEIGHT - BOARD / 2, 0));

  for (let row = 0; row < ROWS; row++) {
    const base = BOARD + row * ROW_HEIGHT;
    // Repisa (las de arriba se apoyan en el listón de la fila de abajo).
    if (row > 0) {
      add(
        new THREE.Vector3(INNER_WIDTH, BOARD, DEPTH - BOARD),
        new THREE.Vector3(0, base - BOARD / 2 + 0.001, BOARD / 2),
      );
    }
    // Listón frontal que lleva las placas.
    add(
      new THREE.Vector3(INNER_WIDTH, LIP, BOARD),
      new THREE.Vector3(0, base + LIP / 2, DEPTH / 2 - BOARD / 2),
    );
    // Piso de la casilla, a la altura del listón.
    add(
      new THREE.Vector3(INNER_WIDTH, BOARD, DEPTH - 2 * BOARD),
      new THREE.Vector3(0, base + LIP - BOARD / 2, 0),
    );
  }
}

// ---------------------------------------------------------------------------
// Placas
// ---------------------------------------------------------------------------

const PLAQUE_W = 720;
const PLAQUE_H = 170;

function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  max: number,
  size: number,
  weight: string,
): void {
  ctx.font = `${weight} ${size}px ${FONT}`;
  const width = ctx.measureText(text).width;
  if (width > max) ctx.font = `${weight} ${Math.floor((size * max) / width)}px ${FONT}`;
  ctx.fillText(text, x, y);
}

/** Placa de un Mundial (como las de la foto) o de la casilla de obsequio. */
function drawPlaque(slot: Ball | GiftSlot): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = PLAQUE_W;
  canvas.height = PLAQUE_H;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fbfaf6';
  ctx.fillRect(0, 0, PLAQUE_W, PLAQUE_H);
  ctx.strokeStyle = '#c9c6bd';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, PLAQUE_W - 4, PLAQUE_H - 4);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  if (!('slug' in slot)) {
    ctx.fillStyle = BRAND_COLORS.pitch;
    ctx.fillRect(10, 10, PLAQUE_W - 20, PLAQUE_H - 20);
    ctx.fillStyle = BRAND_COLORS.gold;
    fit(ctx, 'BALÓN DE OBSEQUIO', PLAQUE_W / 2, 84, PLAQUE_W - 80, 54, '700');
    ctx.fillStyle = BRAND_COLORS.chalk;
    fit(ctx, `Colección ${SITE.name} · 1930 – 2026`, PLAQUE_W / 2, 132, PLAQUE_W - 80, 30, '400');
    return canvas;
  }

  const { worldCup } = slot;
  // Cartel del Mundial a la izquierda.
  const poster = ctx.createLinearGradient(0, 14, 0, PLAQUE_H - 14);
  poster.addColorStop(0, '#3f8fd6');
  poster.addColorStop(1, '#0f4c8c');
  ctx.fillStyle = poster;
  ctx.fillRect(14, 14, 104, PLAQUE_H - 28);
  ctx.fillStyle = '#ffffff';
  fit(ctx, String(worldCup.year), 66, PLAQUE_H / 2 + 14, 92, 38, '900');

  const left = 132;
  const right = PLAQUE_W - 14;
  const center = (left + right) / 2;
  ctx.fillStyle = '#1f1f1f';
  const title = worldCup.champion
    ? `${worldCup.host} ${worldCup.year} - Campeón ${worldCup.champion.toUpperCase()}`
    : `${worldCup.host} ${worldCup.year}`;
  fit(ctx, title, center, 46, right - left - 10, 30, '700');

  const final = parseFinal(worldCup.final);
  const teams = final
    ? [
        { name: final.home, score: final.homeScore },
        { name: final.away, score: final.awayScore },
      ]
    : worldCup.host.split(/,\s*|\s+y\s+/).map((name) => ({ name, score: '' }));
  const step = (right - left) / teams.length;
  teams.forEach((team, i) => {
    const cx = left + step * (i + 0.5);
    const flagW = 74;
    const flagH = 48;
    drawFlag(ctx, team.name, cx - flagW - 8, 72, flagW, flagH);
    ctx.strokeStyle = '#bdbdb8';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - flagW - 8, 72, flagW, flagH);
    ctx.fillStyle = '#333333';
    ctx.textAlign = 'left';
    fit(ctx, team.name, cx + 2, 96, step / 2 - 8, 22, '400');
    if (team.score) {
      ctx.fillStyle = '#111111';
      fit(ctx, team.score, cx + 2, 128, 60, 28, '700');
    }
    ctx.textAlign = 'center';
  });
  return canvas;
}

function plaque(
  slot: Ball | GiftSlot,
  x: number,
  shelfTop: number,
  renderer: THREE.WebGLRenderer,
): THREE.Mesh {
  const texture = new THREE.CanvasTexture(drawPlaque(slot));
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const width = CELL - 0.1;
  const height = width * (PLAQUE_H / PLAQUE_W);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, height),
    new THREE.MeshStandardMaterial({ map: texture, roughness: 0.6 }),
  );
  mesh.position.set(x, shelfTop - LIP / 2, DEPTH / 2 + 0.002);
  return mesh;
}
