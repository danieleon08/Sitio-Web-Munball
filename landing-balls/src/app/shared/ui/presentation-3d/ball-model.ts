import * as THREE from 'three';
import { BallDesign, BallStamp, PanelKind, SeedSet } from './ball-designs';
import { BAKE_FRAGMENT, BAKE_VERTEX, DECOR_CODES } from './ball-shader';
import { drawDecalAtlas } from './decals';
import { MOTIF_ATLAS_CELLS, drawMotifAtlas } from './motifs';

/**
 * Malla 3D de un balón. Las texturas (color, relieve, rugosidad) se hornean una vez en la GPU
 * con el renderer que la va a mostrar y luego se usan en un material físico normal.
 */

/** Radio del balón en unidades de la escena (diámetro 1 = la réplica de ≈ 8 cm). */
export const BALL_RADIUS = 0.5;

const MAX_DECALS = 8;
const PHI = (1 + Math.sqrt(5)) / 2;
const FRONT = new THREE.Vector3(0, 0, 1);

type Seed = {
  dir: THREE.Vector3;
  weight: number;
  order: number;
  kind: 'pentagon' | 'hexagon' | 'other';
};

const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).normalize();

function icosahedronVertices(): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-PHI, PHI]) {
      out.push(v(0, a, b), v(a, b, 0), v(b, 0, a));
    }
  }
  return out;
}

function icosahedronFaces(vertices: THREE.Vector3[]): THREE.Vector3[] {
  const out: THREE.Vector3[] = [];
  const adjacent = (a: THREE.Vector3, b: THREE.Vector3) => a.dot(b) > 0.4;
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      if (!adjacent(vertices[i], vertices[j])) continue;
      for (let k = j + 1; k < vertices.length; k++) {
        if (adjacent(vertices[i], vertices[k]) && adjacent(vertices[j], vertices[k])) {
          out.push(vertices[i].clone().add(vertices[j]).add(vertices[k]).normalize());
        }
      }
    }
  }
  return out;
}

const cubeFaces = () => [v(1, 0, 0), v(-1, 0, 0), v(0, 1, 0), v(0, -1, 0), v(0, 0, 1), v(0, 0, -1)];

const cubeVertices = () => {
  const out: THREE.Vector3[] = [];
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push(v(x, y, z));
  return out;
};

/** Cuatro vértices alternos del cubo: un tetraedro. */
const tetrahedron = () => [v(1, 1, 1), v(1, -1, -1), v(-1, 1, -1), v(-1, -1, 1)];

const cubeEdges = () => {
  const out: THREE.Vector3[] = [];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      out.push(v(a, b, 0), v(a, 0, b), v(0, a, b));
    }
  }
  return out;
};

/** Diferencia angular (pentágonos más pequeños que hexágonos, como en el icosaedro truncado real). */
const TI_WEIGHT = (2.215 * Math.PI) / 180;

function seedsFor(set: SeedSet): Seed[] {
  const make = (
    dirs: THREE.Vector3[],
    weight: number,
    order: number,
    kind: Seed['kind'] = 'other',
  ) => dirs.map((dir) => ({ dir, weight, order, kind }));
  switch (set) {
    case 'truncated-icosahedron': {
      const vertices = icosahedronVertices();
      return [
        ...make(vertices, -TI_WEIGHT, 5, 'pentagon'),
        ...make(icosahedronFaces(vertices), TI_WEIGHT, 6, 'hexagon'),
      ];
    }
    case 'cube-faces':
      return make(cubeFaces(), 0, 4);
    case 'octa-cube':
      return [...make(cubeFaces(), 0.1, 4), ...make(cubeVertices(), -0.1, 3)];
    case 'cube-vertices':
      return make(cubeVertices(), 0, 3);
    case 'cube-vertices-edges':
      return [...make(cubeVertices(), -0.06, 3), ...make(cubeEdges(), 0.04, 2)];
    case 'tetrahedron':
      return make(tetrahedron(), 0, 3);
    case 'cube-faces-edges':
      // Las caras pesan más: quedan como cuadrados de esquinas cortadas y las aristas, como hexágonos.
      return [...make(cubeFaces(), 0.08, 4), ...make(cubeEdges(), -0.08, 2)];
  }
}

/**
 * Rotación que deja de frente el panel pedido y, arriba, al vecino más alto del tipo pedido:
 * así los textos y motivos caen donde en el balón original.
 */
function orientation(design: BallDesign, seeds: Seed[], tet: THREE.Vector3[]): THREE.Quaternion {
  const rotation = new THREE.Quaternion();
  const orient = design.orient;
  if (!orient) return rotation;
  const pool = (kind: PanelKind): THREE.Vector3[] => {
    switch (kind) {
      case 'pentagon':
      case 'hexagon':
        return seeds.filter((s) => s.kind === kind).map((s) => s.dir);
      case 'tetra':
        return tet;
      case 'anti-tetra':
        return tet.map((dir) => dir.clone().negate());
      case 'cube-face':
        return cubeFaces();
      case 'cube-edge':
        return cubeEdges();
      case 'cube-vertex':
        return cubeVertices();
      case 'icosa-vertex':
        return icosahedronVertices();
    }
  };
  const fronts = pool(orient.front);
  if (fronts.length === 0) return rotation;
  const front = nearest(fronts, v(0, 0.2, 1));

  if (orient.at && orient.toward) {
    // Calco de la foto: el panel del frente a `at` y el vecino que mejor encaje hacia `toward`.
    const at = v(...orient.at);
    rotation.setFromUnitVectors(front, at);
    const goal = tangent(v(...orient.toward), at);
    const candidates = pool(orient.up).filter((dir) => Math.abs(dir.dot(front)) < 0.999);
    const closest = Math.max(...candidates.map((dir) => dir.dot(front)));
    let best = 0;
    let bestDot = -Infinity;
    for (const dir of candidates.filter((d) => d.dot(front) > closest - 0.05)) {
      const t = tangent(dir.clone().applyQuaternion(rotation), at);
      const angle = Math.atan2(t.clone().cross(goal).dot(at), t.dot(goal));
      if (t.dot(goal) > bestDot) {
        bestDot = t.dot(goal);
        best = angle;
      }
    }
    return new THREE.Quaternion().setFromAxisAngle(at, best).multiply(rotation);
  }

  rotation.setFromUnitVectors(front, FRONT);

  // Vecinos más cercanos del frente; se gira alrededor del eje de la vista para dejar uno arriba.
  const others = pool(orient.up).filter((dir) => Math.abs(dir.dot(front)) < 0.999);
  const maxDot = Math.max(...others.map((dir) => dir.dot(front)));
  const neighbours = others
    .filter((dir) => dir.dot(front) > maxDot - 0.05)
    .map((dir) => dir.clone().applyQuaternion(rotation));
  const top = neighbours.reduce((best, dir) => (dir.y > best.y ? dir : best), neighbours[0]);
  const roll = new THREE.Quaternion().setFromAxisAngle(
    FRONT,
    Math.atan2(top.x, top.y) + (orient.roll ?? 0),
  );
  return roll.multiply(rotation);
}

const nearest = (pool: THREE.Vector3[], target: THREE.Vector3) =>
  pool.reduce((best, dir) => (dir.dot(target) > best.dot(target) ? dir : best), pool[0]);

/** Componente de `a` tangente a la esfera en `c`, normalizada. */
const tangent = (a: THREE.Vector3, c: THREE.Vector3) =>
  a.clone().addScaledVector(c, -a.dot(c)).normalize();

interface StampFrame {
  center: THREE.Vector3;
  /** Eje x del motivo (tangente). El eje y es centro × x. */
  x: THREE.Vector3;
}

/** Centros y ejes de cada copia de un motivo, ya con el balón orientado. */
function stampFrames(stamp: BallStamp, turn: THREE.Quaternion): StampFrame[] {
  const turned = (dirs: THREE.Vector3[]) => dirs.map((dir) => dir.clone().applyQuaternion(turn));
  switch (stamp.on) {
    case 'hexagons': {
      const pentagons = turned(icosahedronVertices());
      return turned(icosahedronFaces(icosahedronVertices())).map((center) => {
        // De sus tres pentágonos vecinos, el más alto marca el eje x.
        const around = [...pentagons].sort((a, b) => b.dot(center) - a.dot(center)).slice(0, 3);
        const top = around.reduce((best, dir) => (dir.y > best.y ? dir : best), around[0]);
        return { center, x: tangent(top, center) };
      });
    }
    case 'tetra': {
      // Eje x hacia el vértice vecino más alto (los motivos tienen simetría de orden 3).
      const tet = turned(tetrahedron());
      return tet.map((center) => {
        const top = tet
          .filter((dir) => dir !== center)
          .reduce((best, dir) => (dir.y > best.y ? dir : best));
        return { center, x: tangent(top, center) };
      });
    }
    case 'cube-faces': {
      // Eje largo de cada cara: x→z, y→x, z→y (así los paneles vecinos encajan).
      const axes: [THREE.Vector3, THREE.Vector3][] = [
        [v(1, 0, 0), v(0, 0, 1)],
        [v(-1, 0, 0), v(0, 0, 1)],
        [v(0, 1, 0), v(1, 0, 0)],
        [v(0, -1, 0), v(1, 0, 0)],
        [v(0, 0, 1), v(0, 1, 0)],
        [v(0, 0, -1), v(0, 1, 0)],
      ];
      return axes.map(([n, a]) => ({
        center: n.applyQuaternion(turn),
        x: a.applyQuaternion(turn),
      }));
    }
    case 'icosahedron': {
      const vertices = turned(icosahedronVertices());
      return vertices.map((center) => {
        const around = vertices.filter((dir) => dir !== center && dir.dot(center) > 0.4);
        // El vecino más cercano a la cámara; si empatan (el del frente), el de más a la derecha.
        const toward = around.reduce((best, dir) =>
          dir.z > best.z + 1e-6 || (Math.abs(dir.z - best.z) <= 1e-6 && dir.x > best.x)
            ? dir
            : best,
        );
        return { center, x: tangent(toward, center) };
      });
    }
  }
}

/** Tangente de referencia de cada semilla: hacia la semilla vecina más cercana. */
function referenceFor(seed: Seed, seeds: Seed[]): THREE.Vector3 {
  let best: THREE.Vector3 | null = null;
  let max = -Infinity;
  for (const other of seeds) {
    if (other === seed) continue;
    const d = other.dir.dot(seed.dir);
    if (d > max && d < 0.9999) {
      max = d;
      best = other.dir;
    }
  }
  const ref = (best ?? new THREE.Vector3(0, 1, 0)).clone();
  ref.addScaledVector(seed.dir, -ref.dot(seed.dir));
  if (ref.lengthSq() < 1e-6) ref.set(1, 0, 0);
  return ref.normalize();
}

const color = (hex: string) => new THREE.Color(hex);

export interface BallMesh {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshPhysicalMaterial>;
  dispose: () => void;
}

export interface BallMeshOptions {
  /** Ancho de la textura de color (por defecto 4096 en lienzos de ≥ 900 px reales, 2048 en el resto). */
  colorWidth?: number;
  /** Ancho de las texturas de relieve y rugosidad (por defecto 2048). */
  detailWidth?: number;
  /** Segmentos de la esfera [ancho, alto] (por defecto [256, 160]). Menos para escenas con muchos balones. */
  segments?: readonly [number, number];
}

/**
 * Crea el balón horneando sus texturas en la GPU de una sola vez (bloquea el hilo principal).
 * Úsalo en herramientas internas (`/render/balon/:slug`); en el sitio, `createBallMeshAsync`.
 */
export function createBallMesh(
  design: BallDesign,
  renderer: THREE.WebGLRenderer,
  options: BallMeshOptions = {},
): BallMesh {
  const bake = prepareBall(design, renderer, options);
  for (const step of bake.steps) step();
  return bake.finish();
}

/**
 * Igual que `createBallMesh`, pero sin congelar la página: compila el shader de horneado en
 * paralelo (KHR_parallel_shader_compile) y hornea por franjas, esperando a que la GPU termine cada una
 * para que el navegador siga pintando y respondiendo al scroll.
 */
export async function createBallMeshAsync(
  design: BallDesign,
  renderer: THREE.WebGLRenderer,
  options: BallMeshOptions = {},
): Promise<BallMesh> {
  const bake = prepareBall(design, renderer, options);
  // El programa se compila con el destino de horneado activo, para que coincida con el que se usa al dibujar.
  const previousTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(bake.target);
  const compiled = renderer.compileAsync(bake.quad, bake.camera);
  renderer.setRenderTarget(previousTarget);
  await compiled;
  const gl = renderer.getContext();
  for (const step of bake.steps) {
    step();
    await gpuDone(gl);
  }
  return bake.finish();
}

/** Espera sin bloquear (setTimeout también corre con la pestaña en segundo plano). */
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Espera a que la GPU termine lo pedido hasta ahora, sin bloquear el hilo principal.
 * Así el horneado no se acumula en la cola de la GPU y no retrasa los cuadros de la página.
 */
async function gpuDone(gl: WebGLRenderingContext | WebGL2RenderingContext): Promise<void> {
  if (!('fenceSync' in gl)) return wait(0);
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  if (!sync) return wait(0);
  gl.flush();
  try {
    // Con un tope, por si el contexto se pierde a mitad de camino.
    for (let i = 0; i < 500 && !gl.isContextLost(); i++) {
      if (gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.SIGNALED) return;
      await wait(4);
    }
  } finally {
    gl.deleteSync(sync);
  }
}

interface BallBake {
  quad: THREE.Mesh;
  camera: THREE.OrthographicCamera;
  /** Primer destino de horneado (para precompilar el programa). */
  target: THREE.WebGLRenderTarget;
  /** Cada paso dibuja una franja de una textura y deja el destino como estaba. */
  steps: (() => void)[];
  /** Libera lo usado para hornear y arma la malla final. */
  finish: () => BallMesh;
}

/** Máximo de píxeles por franja de horneado: dibujos cortos para no acaparar la GPU. */
const BAKE_TILE_PIXELS = 256 * 1024;

function prepareBall(
  design: BallDesign,
  renderer: THREE.WebGLRenderer,
  options: BallMeshOptions,
): BallBake {
  const maxTexture = renderer.capabilities.maxTextureSize;
  // Textura de color de 4096 solo si el lienzo es grande en píxeles reales (pantallas densas o
  // visores amplios): en el resto, 2048 ya da más de un texel por píxel incluso con el zoom máximo.
  const canvas = renderer.domElement;
  const large = canvas.clientWidth * renderer.getPixelRatio() >= 900;
  const colorWidth = Math.min(options.colorWidth ?? (large ? 4096 : 2048), maxTexture);
  const detailWidth = Math.min(options.detailWidth ?? 2048, maxTexture);

  // --- Semillas de los paneles, ya orientadas ---
  const layout = design.layout;
  const seeds =
    layout.kind === 'cells'
      ? seedsFor(layout.seeds)
      : layout.kind === 'propellers'
        ? seedsFor('cube-faces')
        : [];
  // Hélices (+Teamgeist): eje largo de cada cara, +x/−x → z, +y/−y → x, +z/−z → y (en el orden de cubeFaces).
  const propellerAxes =
    layout.kind === 'propellers'
      ? [v(0, 0, 1), v(0, 0, 1), v(1, 0, 0), v(1, 0, 0), v(0, 1, 0), v(0, 1, 0)]
      : [];
  const tet = tetrahedron();
  const turn = orientation(design, seeds, tet);
  for (const dir of [...seeds.map((s) => s.dir), ...tet, ...propellerAxes])
    dir.applyQuaternion(turn);

  const seedCount = Math.max(1, seeds.length);
  const seedUniform = Array.from({ length: seedCount }, (_, i) => {
    const seed = seeds[i];
    return seed
      ? new THREE.Vector4(seed.dir.x, seed.dir.y, seed.dir.z, seed.weight)
      : new THREE.Vector4(0, 1, 0, 0);
  });
  const refUniform = Array.from({ length: seedCount }, (_, i) => {
    const seed = seeds[i];
    if (!seed) return new THREE.Vector4(1, 0, 0, 4);
    const ref = propellerAxes[i] ?? referenceFor(seed, seeds);
    return new THREE.Vector4(ref.x, ref.y, ref.z, seed.order);
  });

  // --- Textos impresos ---
  const decals = design.decals.slice(0, MAX_DECALS);
  const atlas = drawDecalAtlas(decals);
  const atlasTexture = new THREE.CanvasTexture(atlas.canvas);
  atlasTexture.colorSpace = THREE.SRGBColorSpace;
  atlasTexture.generateMipmaps = true;
  atlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
  atlasTexture.needsUpdate = true;

  const decalCenters: THREE.Vector4[] = [];
  const decalUps: THREE.Vector4[] = [];
  const decalRects: THREE.Vector4[] = [];
  for (let i = 0; i < MAX_DECALS; i++) {
    const decal = decals[i];
    const cell = atlas.cells[i];
    if (!decal || !cell) {
      decalCenters.push(new THREE.Vector4(0, 0, 1, 0));
      decalUps.push(new THREE.Vector4(0, 1, 0, 1));
      decalRects.push(new THREE.Vector4(0, 0, 1, 1));
      continue;
    }
    let center = new THREE.Vector3(...decal.dir).normalize();
    const pool =
      decal.snap === 'pentagon'
        ? seeds.filter((s) => s.kind === 'pentagon').map((s) => s.dir)
        : decal.snap === 'hexagon'
          ? seeds.filter((s) => s.kind === 'hexagon').map((s) => s.dir)
          : decal.snap === 'tetra'
            ? tet
            : [];
    if (pool.length) {
      center = pool
        .reduce((best, dir) => (dir.dot(center) > best.dot(center) ? dir : best), pool[0])
        .clone();
    }
    const up = new THREE.Vector3(0, 1, 0);
    up.addScaledVector(center, -up.dot(center));
    if (up.lengthSq() < 1e-6) up.set(0, 0, -1);
    up.normalize();
    if (decal.tilt) up.applyAxisAngle(center, decal.tilt);
    decalCenters.push(new THREE.Vector4(center.x, center.y, center.z, decal.width));
    // Alto / ancho; negativo = texto curvado a lo largo del paralelo.
    decalUps.push(new THREE.Vector4(up.x, up.y, up.z, decal.curve ? -cell.aspect : cell.aspect));
    decalRects.push(new THREE.Vector4(...cell.rect));
  }

  // --- Motivos estampados ---
  const stamps = (design.stamps ?? []).slice(0, MOTIF_ATLAS_CELLS);
  const motifCanvas = stamps.length ? drawMotifAtlas(stamps, design) : null;
  const motifTexture = motifCanvas ? new THREE.CanvasTexture(motifCanvas) : null;
  if (motifTexture) {
    motifTexture.colorSpace = THREE.SRGBColorSpace;
    motifTexture.premultiplyAlpha = true;
    motifTexture.generateMipmaps = true;
    motifTexture.minFilter = THREE.LinearMipmapLinearFilter;
    motifTexture.needsUpdate = true;
  }
  const stampCenters: THREE.Vector4[] = [];
  const stampAxes: THREE.Vector4[] = [];
  stamps.forEach((stamp, cell) => {
    for (const frame of stampFrames(stamp, turn)) {
      stampCenters.push(
        new THREE.Vector4(frame.center.x, frame.center.y, frame.center.z, stamp.size),
      );
      stampAxes.push(new THREE.Vector4(frame.x.x, frame.x.y, frame.x.z, cell));
    }
  });

  // --- Material de horneado ---
  const finish = design.finish;
  const strips =
    layout.kind === 'strips'
      ? new THREE.Vector4(layout.perFace, layout.zigzag ?? 0, layout.zigFreq ?? 0, layout.bow ?? 0)
      : new THREE.Vector4(1, 0, 0, 0);
  const strips2 =
    layout.kind === 'strips'
      ? new THREE.Vector2(layout.tongue ?? 0, layout.split ? 1 : 0)
      : new THREE.Vector2(0, 0);
  const palette = Array.from({ length: 8 }, (_, i) =>
    color(design.colors[i] ?? design.colors[0] ?? '#000000'),
  );
  const lace = design.laces
    ? new THREE.Vector2(
        design.laces.style === 'ladder' ? 1 : 2,
        design.laces.face === 'front' ? 4 : 2,
      )
    : new THREE.Vector2(0, 0);

  const bake = new THREE.ShaderMaterial({
    vertexShader: BAKE_VERTEX,
    fragmentShader: BAKE_FRAGMENT,
    defines: {
      NSEEDS: seedCount,
      NDECALS: MAX_DECALS,
      NSTAMPS: stampCenters.length,
      DECOR: DECOR_CODES[design.decor],
      ...(layout.kind === 'strips' ? { LAYOUT_STRIPS: 1 } : {}),
      ...(layout.kind === 'propellers' ? { LAYOUT_PROPELLERS: 1 } : {}),
      ...(design.pattern === 'honeycomb' ? { PATTERN_HONEYCOMB: 1 } : {}),
    },
    uniforms: {
      uPass: { value: 0 },
      uTexWidth: { value: colorWidth },
      uTile: { value: new THREE.Vector4(0, 0, 1, 1) },
      uBase: { value: color(design.base) },
      uSeam: { value: color(design.seam) },
      uC: { value: palette },
      uFinish: {
        value: new THREE.Vector4(
          finish.roughness,
          finish.pillow,
          finish.pillowWidth,
          finish.groove,
        ),
      },
      uFinish2: {
        value: new THREE.Vector4(finish.grooveWidth, finish.grain, 0, design.valve ? 1 : 0),
      },
      uWear: { value: design.wear ?? 0 },
      uLace: { value: lace },
      uStrips: { value: strips },
      uStrips2: { value: strips2 },
      uTwist: { value: layout.kind === 'cells' ? (layout.twist ?? 0) : 0 },
      uSeeds: { value: seedUniform },
      uRefs: { value: refUniform },
      uDecals: { value: atlasTexture },
      uDecalSize: { value: new THREE.Vector2(atlas.canvas.width, atlas.canvas.height) },
      uDecalC: { value: decalCenters },
      uDecalU: { value: decalUps },
      uDecalR: { value: decalRects },
      uStampTex: { value: motifTexture },
      uStampC: { value: stampCenters },
      uStampX: { value: stampAxes },
    },
    depthTest: false,
    depthWrite: false,
  });

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bake);
  quad.frustumCulled = false;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const makeTarget = (width: number, srgb: boolean) =>
    new THREE.WebGLRenderTarget(width, width / 2, {
      colorSpace: srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace,
      depthBuffer: false,
      generateMipmaps: true,
      minFilter: THREE.LinearMipmapLinearFilter,
      magFilter: THREE.LinearFilter,
      wrapS: THREE.RepeatWrapping,
      wrapT: THREE.ClampToEdgeWrapping,
      anisotropy: renderer.capabilities.getMaxAnisotropy(),
    });

  const colorTarget = makeTarget(colorWidth, true);
  const auxTarget = makeTarget(detailWidth, false);
  const normalTarget = makeTarget(detailWidth, false);

  // En franjas, para no bloquear la GPU con un único dibujo muy largo (al menos 4 por textura).
  const steps: (() => void)[] = [];
  const addPass = (target: THREE.WebGLRenderTarget, pass: number, texWidth: number) => {
    const tiles = Math.max(4, Math.ceil((target.width * target.height) / BAKE_TILE_PIXELS));
    const tileHeight = target.height / tiles;
    for (let i = 0; i < tiles; i++) {
      steps.push(() => {
        const previousTarget = renderer.getRenderTarget();
        bake.uniforms['uPass'].value = pass;
        bake.uniforms['uTexWidth'].value = texWidth;
        bake.uniforms['uTile'].value.set(0, i / tiles, 1, 1 / tiles);
        target.viewport.set(0, i * tileHeight, target.width, tileHeight);
        target.scissor.copy(target.viewport);
        target.scissorTest = true;
        renderer.setRenderTarget(target);
        renderer.render(quad, camera);
        target.scissorTest = false;
        renderer.setRenderTarget(previousTarget);
      });
    }
  };
  addPass(colorTarget, 0, colorWidth);
  addPass(auxTarget, 1, detailWidth);
  addPass(normalTarget, 2, detailWidth);

  const finishMesh = (): BallMesh => {
    quad.geometry.dispose();
    bake.dispose();
    atlasTexture.dispose();
    motifTexture?.dispose();

    // --- Malla final ---
    const [widthSegments, heightSegments] = options.segments ?? [256, 160];
    const geometry = new THREE.SphereGeometry(BALL_RADIUS, widthSegments, heightSegments);
    const material = new THREE.MeshPhysicalMaterial({
      map: colorTarget.texture,
      normalMap: normalTarget.texture,
      roughnessMap: auxTarget.texture,
      roughness: 1,
      metalness: 0,
      displacementMap: auxTarget.texture,
      displacementScale: finish.pillow * BALL_RADIUS,
      displacementBias: -finish.pillow * BALL_RADIUS * 0.6,
      clearcoat: finish.clearcoat,
      clearcoatRoughness: 0.3,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'ball';

    return {
      mesh,
      dispose: () => {
        colorTarget.dispose();
        auxTarget.dispose();
        normalTarget.dispose();
      },
    };
  };

  return { quad, camera, target: colorTarget, steps, finish: finishMesh };
}
