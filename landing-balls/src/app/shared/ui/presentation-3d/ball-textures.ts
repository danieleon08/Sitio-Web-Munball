import * as THREE from 'three';

/**
 * Texturas horneadas de los balones (proyección equirrectangular), generadas con
 * `npm run balls` en public/balls/textures/. La caja de colección las carga ya hechas: así no
 * compila un shader de horneado por balón (en una GPU integrada eso tomaba alrededor de un minuto).
 */
export type BallTextureKind = 'color' | 'normal';

/** Ancho de cada textura (el alto es la mitad). Suficiente para 24 balones pequeños en pantalla. */
export const BALL_TEXTURE_WIDTHS: Record<BallTextureKind, number> = { color: 768, normal: 384 };

export function ballTextureUrl(slug: string, kind: BallTextureKind): string {
  return `/balls/textures/${slug}-${kind}.webp`;
}

export interface BakedBallTextures {
  map: THREE.Texture;
  normalMap: THREE.Texture;
}

/** Carga las dos texturas horneadas de un balón. Falla si alguna no existe. */
export async function loadBallTextures(
  slug: string,
  renderer: THREE.WebGLRenderer,
): Promise<BakedBallTextures> {
  const loader = new THREE.TextureLoader();
  const [map, normalMap] = await Promise.all([
    loader.loadAsync(ballTextureUrl(slug, 'color')),
    loader.loadAsync(ballTextureUrl(slug, 'normal')),
  ]);
  map.colorSpace = THREE.SRGBColorSpace;
  normalMap.colorSpace = THREE.NoColorSpace;
  for (const texture of [map, normalMap]) {
    texture.wrapS = THREE.RepeatWrapping;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  }
  return { map, normalMap };
}
