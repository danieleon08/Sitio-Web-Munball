import * as THREE from 'three';
import { BALL_RADIUS, BallMesh, createBallMeshAsync } from './ball-model';
import { BallDesign } from './ball-designs';
import { loadBallTextures } from './ball-textures';

/**
 * Balón en dos tiempos, para que el visor 3D aparezca rápido y nunca congele la página:
 *
 * 1. Al instante, con las texturas horneadas de antemano (`npm run balls`, las mismas de la caja
 *    de colección): solo hay que descargarlas, no compilar el shader de horneado.
 * 2. En segundo plano, el horneado completo en alta resolución (relieve y rugosidad incluidos).
 *    Cuando la GPU termina, se precompila el material final y se cambia en la misma malla.
 *
 * Si las texturas previas no existen, hornea directamente la versión completa.
 */
export async function progressiveBall(
  slug: string,
  design: BallDesign,
  renderer: THREE.WebGLRenderer,
): Promise<BallMesh> {
  let preview: Awaited<ReturnType<typeof loadBallTextures>>;
  try {
    preview = await loadBallTextures(slug, renderer);
  } catch {
    return createBallMeshAsync(design, renderer);
  }

  const mesh: BallMesh['mesh'] = new THREE.Mesh(
    new THREE.SphereGeometry(BALL_RADIUS, 128, 80),
    new THREE.MeshPhysicalMaterial({
      map: preview.map,
      normalMap: preview.normalMap,
      roughness: design.finish.roughness,
      metalness: 0,
      clearcoat: design.finish.clearcoat,
      clearcoatRoughness: 0.3,
    }),
  );
  mesh.name = 'ball';

  let disposed = false;
  let disposeFull: (() => void) | null = null;

  void upgrade();

  async function upgrade(): Promise<void> {
    let full: BallMesh;
    try {
      full = await createBallMeshAsync(design, renderer);
    } catch (error) {
      console.error('[FutGallery] No se pudo hornear el balón en alta resolución', error);
      return;
    }
    if (!disposed) {
      // Precompila el material final con la escena real (luces y entorno) antes de mostrarlo.
      const scene = sceneOf(mesh);
      if (scene) await renderer.compileAsync(full.mesh, new THREE.PerspectiveCamera(), scene);
    }
    if (disposed) {
      full.mesh.geometry.dispose();
      full.mesh.material.dispose();
      full.dispose();
      return;
    }
    const previous = { geometry: mesh.geometry, material: mesh.material };
    mesh.geometry = full.mesh.geometry;
    mesh.material = full.mesh.material;
    previous.geometry.dispose();
    previous.material.dispose();
    preview.map.dispose();
    preview.normalMap.dispose();
    disposeFull = full.dispose;
  }

  return {
    mesh,
    dispose: () => {
      disposed = true;
      disposeFull?.();
    },
  };
}

function sceneOf(object: THREE.Object3D): THREE.Scene | null {
  let node: THREE.Object3D | null = object;
  while (node && !(node as THREE.Scene).isScene) node = node.parent;
  return (node as THREE.Scene | null) ?? null;
}
