import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PresentationId } from '../../../core/config/presentations';
import { BRAND_FONTS } from '../../../core/config/brand';
import { Ball } from '../../../core/models/ball.model';
import { absoluteUrl } from '../../../core/seo/seo';
import { ownerLink } from '../../../core/services/ball-catalog';
import { SHADOWLESS_LAYER } from '../model-viewer/contact-shadows';
import { BALL_RADIUS } from './ball-model';
import { designFor } from './ball-designs';
import { LABEL_HEIGHT, LABEL_WIDTH, drawLabel } from './label-card';
import { progressiveBall } from './progressive-ball';
import { SCAN_STICKER_ASPECT, STICKER_ASPECT, drawScanSticker, drawSmartSticker } from './stickers';

/**
 * Modelo 3D de una presentación, construido a partir de las fotos del producto.
 * Unidades: el balón mide 1 de diámetro (≈ 8 cm); las cotas en mm de este archivo
 * son aproximadas, a razón de 0,01 ≈ 1 mm.
 *
 * - Acrílico: cubo de acrílico de 3 mm con tapa, limpio (sin clips a la vista), sobre una base
 *   negra, con un cuadro de césped sintético, un aro transparente que sostiene el balón y, al
 *   frente abajo a la derecha, el sticker inteligente: chip NFC y código QR con el logo de FutGallery.
 * - Plástico: caja de PVC delgado, apenas más grande que el balón, con solapa superior,
 *   césped sintético en el piso, la tarjeta impresa de la final al frente y, en la cara lateral
 *   derecha abajo a la izquierda, la etiqueta con el código QR (sin chip) de la ficha del balón.
 */
export async function buildPresentation(
  ball: Ball,
  variant: PresentationId,
  renderer: THREE.WebGLRenderer,
): Promise<THREE.Object3D> {
  const design = designFor(ball);
  const { mesh, dispose } = await progressiveBall(ball.slug, design, renderer);
  const group = new THREE.Group();
  group.name = `${ball.slug}-${variant}`;
  group.userData['dispose'] = dispose;

  // Misma cara que en la foto del catálogo, un poco inclinada hacia arriba porque la caja se mira desde arriba.
  const [viewX, viewY] = design.view ?? [0, 0];
  mesh.rotation.set(viewX - 0.24, viewY, 0);

  await brandFontsReady();
  if (variant === 'acrilico') buildAcrylic(group, mesh, ball, renderer);
  else buildPlastic(group, mesh, ball, design.base, renderer);
  return group;
}

// ---------------------------------------------------------------------------
// Materiales
// ---------------------------------------------------------------------------

/** Cara de una lámina transparente: casi invisible, con reflejos nítidos. */
function clearFace(opacity: number, roughness = 0.04): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    metalness: 0,
    roughness,
    transparent: true,
    opacity,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.6,
    depthWrite: false,
  });
}

/** Canto del acrílico: brilla más que la cara, con un leve tono verdoso. */
function acrylicEdge(): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: '#eef8f4',
    emissive: '#ffffff',
    emissiveIntensity: 0.12,
    roughness: 0.12,
    transparent: true,
    opacity: 0.55,
    envMapIntensity: 1.4,
    depthWrite: false,
  });
}

/** Lámina gruesa: material de canto en los 4 lados delgados y de cara en los 2 grandes. */
export function slab(size: THREE.Vector3, face: THREE.Material, edge: THREE.Material): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
  const thin = size.x <= size.y && size.x <= size.z ? 0 : size.y <= size.z ? 1 : 2;
  // Orden de grupos de BoxGeometry: +x, -x, +y, -y, +z, -z.
  const materials = [0, 1, 2, 3, 4, 5].map((i) => (Math.floor(i / 2) === thin ? face : edge));
  return new THREE.Mesh(geometry, materials);
}

// ---------------------------------------------------------------------------
// Caja de acrílico
// ---------------------------------------------------------------------------

function buildAcrylic(
  group: THREE.Group,
  ballMesh: THREE.Mesh,
  ball: Ball,
  renderer: THREE.WebGLRenderer,
): void {
  const S = 1.38; // lado exterior del cubo
  const t = 0.03; // espesor del acrílico (3 mm)
  const baseSize = S + 0.11;
  const baseHeight = 0.065;

  const face = clearFace(0.1);
  const edge = acrylicEdge();
  const ring = clearFace(0.28, 0.08);

  // Base negra de acrílico.
  const base = new THREE.Mesh(
    new RoundedBoxGeometry(baseSize, baseHeight, baseSize, 3, 0.012),
    new THREE.MeshPhysicalMaterial({
      color: '#121413',
      roughness: 0.28,
      metalness: 0,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );
  base.position.y = baseHeight / 2;
  group.add(base);

  const floor = baseHeight;
  const wallHeight = S - t;

  // Paredes y tapa.
  const front = slab(new THREE.Vector3(S, wallHeight, t), face, edge);
  front.position.set(0, floor + wallHeight / 2, S / 2 - t / 2);
  const back = front.clone();
  back.position.z = -front.position.z;
  const left = slab(new THREE.Vector3(t, wallHeight, S - 2 * t), face, edge);
  left.position.set(-S / 2 + t / 2, floor + wallHeight / 2, 0);
  const right = left.clone();
  right.position.x = -left.position.x;
  const lid = slab(new THREE.Vector3(S, t, S), face, edge);
  lid.position.set(0, floor + wallHeight + t / 2, 0);
  group.add(front, back, left, right, lid);

  // Sticker inteligente (NFC + QR) al frente, abajo a la derecha.
  addFrontSticker(group, ball, renderer, S / 2, floor);

  group.add(turf(S - 2 * t - 0.12, floor));

  // Aro transparente que sostiene el balón.
  const ringHeight = 0.12;
  const ringInner = 0.165;
  const ringOuter = 0.19;
  const ringGeometry = new THREE.LatheGeometry(
    [
      new THREE.Vector2(ringInner, 0),
      new THREE.Vector2(ringOuter, 0),
      new THREE.Vector2(ringOuter, ringHeight),
      new THREE.Vector2(ringInner, ringHeight),
      new THREE.Vector2(ringInner, 0),
    ],
    64,
  );
  const ringBase = floor + 0.03;
  const stand = new THREE.Mesh(ringGeometry, ring);
  stand.position.y = ringBase;
  group.add(stand);

  const contact = (ringInner + ringOuter) / 2;
  const ringTop = ringBase + ringHeight;
  ballMesh.position.set(0, ringTop + Math.sqrt(BALL_RADIUS ** 2 - contact ** 2), 0);
  group.add(ballMesh);
}

/** Espera las tipografías de la marca para dibujar el sticker (si tardan, sigue sin ellas). */
export async function brandFontsReady(): Promise<void> {
  const fonts = typeof document !== 'undefined' ? document.fonts : undefined;
  if (!fonts) return;
  const load = Promise.all([
    fonts.load(`900 64px ${BRAND_FONTS.display}`),
    fonts.load(`500 26px ${BRAND_FONTS.mono}`),
  ]).catch(() => []);
  await Promise.race([load, new Promise((resolve) => setTimeout(resolve, 800))]);
}

function stickerTexture(
  canvas: HTMLCanvasElement,
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

/** Rectángulo de esquinas redondeadas centrado en el origen, con UV de 0 a 1. */
function roundedPlane(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const x = -width / 2;
  const y = -height / 2;
  const shape = new THREE.Shape();
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  const geometry = new THREE.ShapeGeometry(shape, 12);
  const position = geometry.attributes['position'] as THREE.BufferAttribute;
  const uv = geometry.attributes['uv'] as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, (position.getX(i) - x) / width, (position.getY(i) - y) / height);
  }
  return geometry;
}

/**
 * Sticker inteligente (3 × 3,5 cm) pegado por fuera de la cara frontal, abajo a la derecha:
 * el símbolo NFC arriba (ahí va el chip) y el código QR con el logo de FutGallery, ambos hacia la
 * ficha del dueño. Es opaco y va apenas delante del acrílico; desde dentro de la caja se ve el
 * respaldo blanco del vinilo.
 */
function addFrontSticker(
  group: THREE.Group,
  ball: Ball,
  renderer: THREE.WebGLRenderer,
  /** Medio lado del cubo: la cara frontal está en z = half y el borde derecho en x = half. */
  half: number,
  floor: number,
): void {
  const width = 0.3;
  const height = width / STICKER_ASPECT;
  // Margen desde los bordes de la cara, para que el canto del acrílico no lo cruce.
  const margin = 0.085;
  const x = half - margin - width / 2;
  const y = floor + margin + height / 2;
  const z = half + 0.0016;

  const geometry = roundedPlane(width, height, width * 0.094);
  const sticker = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      map: stickerTexture(drawSmartSticker(absoluteUrl(ownerLink(ball, 'acrilico'))), renderer),
      roughness: 0.45,
      clearcoat: 0.8,
      clearcoatRoughness: 0.18,
    }),
  );
  sticker.name = 'sticker-nfc-qr';
  sticker.position.set(x, y, z);

  const back = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: '#e6e8e4', roughness: 0.6 }),
  );
  back.rotation.y = Math.PI;
  back.position.set(x, y, z - 0.0006);

  group.add(sticker, back);
}

/**
 * Etiqueta QR de la caja plástica (≈ 2,5 × 3 cm), pegada por fuera de la cara lateral derecha,
 * abajo a la izquierda (junto a la arista de la tarjeta impresa). Solo lleva el código QR, sin chip
 * NFC, hacia la ficha del dueño con `?caja=plastico`. Desde dentro se ve el respaldo blanco.
 */
function addSideQr(
  group: THREE.Group,
  ball: Ball,
  renderer: THREE.WebGLRenderer,
  /** Medio lado de la caja: la cara derecha está en x = half y la frontal en z = half. */
  half: number,
  floor: number,
): void {
  const width = 0.25;
  const height = width / SCAN_STICKER_ASPECT;
  // Margen desde las aristas, fuera del redondeo del PVC.
  const margin = 0.07;
  const z = half - margin - width / 2;
  const y = floor + margin + height / 2;
  const x = half + 0.0025;

  const geometry = roundedPlane(width, height, width * 0.07);
  const sticker = new THREE.Mesh(
    geometry,
    new THREE.MeshPhysicalMaterial({
      map: stickerTexture(drawScanSticker(absoluteUrl(ownerLink(ball, 'plastico'))), renderer),
      roughness: 0.5,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    }),
  );
  sticker.name = 'sticker-qr';
  // De cara a +x: el borde izquierdo de la etiqueta (visto de frente) queda hacia la tarjeta.
  sticker.rotation.y = Math.PI / 2;
  sticker.position.set(x, y, z);

  const back = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color: '#e6e8e4', roughness: 0.6 }),
  );
  back.rotation.y = -Math.PI / 2;
  back.position.set(x - 0.0006, y, z);

  group.add(sticker, back);
}

/** Cuadro de césped sintético: tapete verde y hojas de pasto. `y` es la altura del piso. */
function turf(size: number, y: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(size, TURF_MAT, size),
    new THREE.MeshStandardMaterial({ color: '#2a5a20', roughness: 0.95 }),
  );
  mat.position.y = y + TURF_MAT / 2;
  group.add(mat, grass(size, y + TURF_MAT));
  return group;
}

/** Espesor del tapete del césped. */
const TURF_MAT = 0.012;

/** Hojas de césped como instancias: cada una es una cinta afilada y un poco curva. */
function grass(size: number, y: number): THREE.InstancedMesh {
  const height = 0.06;
  const blade = new THREE.PlaneGeometry(0.011, height, 1, 4);
  const position = blade.attributes['position'] as THREE.BufferAttribute;
  for (let i = 0; i < position.count; i++) {
    const py = position.getY(i) + height / 2;
    const k = py / height;
    position.setX(i, position.getX(i) * (1 - k * 0.92));
    position.setY(i, py);
    position.setZ(i, k * k * 0.018);
  }
  blade.computeVertexNormals();

  // Misma densidad en las dos cajas (≈ 14 000 hojas en el cuadro de la caja de acrílico).
  const count = Math.round(size * size * 9700);
  const mesh = new THREE.InstancedMesh(
    blade,
    new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide }),
    count,
  );
  const palette = ['#3f8f2f', '#4f9e36', '#2f7a2a', '#64b041', '#377f2c', '#5aa63a'].map(
    (c) => new THREE.Color(c),
  );
  const matrix = new THREE.Matrix4();
  const quaternion = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const scale = new THREE.Vector3();
  const point = new THREE.Vector3();
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < count; i++) {
    point.set((random() - 0.5) * size * 0.98, y, (random() - 0.5) * size * 0.98);
    euler.set((random() - 0.5) * 0.7, random() * Math.PI * 2, (random() - 0.5) * 0.7);
    quaternion.setFromEuler(euler);
    const s = 0.75 + random() * 0.55;
    scale.set(1, s, 1);
    matrix.compose(point, quaternion, scale);
    mesh.setMatrixAt(i, matrix);
    mesh.setColorAt(i, palette[Math.floor(random() * palette.length)]);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingBox();
  mesh.computeBoundingSphere();
  // El césped queda dentro de la caja: su sombra no se ve, así que no se dibuja en el pase de sombra.
  mesh.layers.set(SHADOWLESS_LAYER);
  return mesh;
}

// ---------------------------------------------------------------------------
// Caja plástica
// ---------------------------------------------------------------------------

function buildPlastic(
  group: THREE.Group,
  ballMesh: THREE.Mesh,
  ball: Ball,
  ballColor: string,
  renderer: THREE.WebGLRenderer,
): void {
  const W = 1.07;
  const H = 1.09;
  const box = new RoundedBoxGeometry(W, H, W, 3, 0.022);

  // Primero las caras traseras y después las delanteras, para que la transparencia se ordene bien.
  const backMaterial = clearFace(0.08, 0.1);
  backMaterial.side = THREE.BackSide;
  const frontMaterial = clearFace(0.13, 0.08);
  frontMaterial.color.set('#f2f7fa');
  const back = new THREE.Mesh(box, backMaterial);
  back.renderOrder = 1;
  const front = new THREE.Mesh(box, frontMaterial);
  front.renderOrder = 3;
  back.position.y = front.position.y = H / 2;

  // Pliegues del PVC: líneas claras en las aristas.
  const creases = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(W - 0.012, H - 0.012, W - 0.012)),
    new THREE.LineBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
    }),
  );
  creases.position.y = H / 2;
  creases.renderOrder = 4;

  // Solapa superior metida por dentro del frente.
  const flapMaterial = clearFace(0.1, 0.1);
  flapMaterial.side = THREE.DoubleSide;
  const flap = new THREE.Mesh(new THREE.PlaneGeometry(W - 0.05, 0.14), flapMaterial);
  flap.position.set(0, H - 0.075, W / 2 - 0.03);
  flap.rotation.x = -0.16;
  flap.renderOrder = 2;
  group.add(back, front, creases, flap);

  // Tarjeta impresa al frente, por dentro de la caja.
  const labelCanvas = drawLabel(ball, ballColor);
  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  labelTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const labelWidth = W - 0.1;
  const labelHeight = labelWidth * (LABEL_HEIGHT / LABEL_WIDTH);
  const paper = new THREE.MeshStandardMaterial({ color: '#f3f3ef', roughness: 0.7 });
  const printed = new THREE.MeshStandardMaterial({ map: labelTexture, roughness: 0.55 });
  const label = new THREE.Mesh(new THREE.BoxGeometry(labelWidth, labelHeight, 0.004), [
    paper,
    paper,
    paper,
    paper,
    printed,
    paper,
  ]);
  label.position.set(0.02, 0.035 + labelHeight / 2, W / 2 - 0.012);
  group.add(label);

  addSideQr(group, ball, renderer, W / 2, 0);

  // Césped sintético en el piso, como en la caja de acrílico. El balón se hunde un poco en el pasto.
  group.add(turf(W - 0.09, 0.004));
  ballMesh.position.set(0, 0.004 + TURF_MAT + 0.028 + BALL_RADIUS, -0.01);
  group.add(ballMesh);
}
