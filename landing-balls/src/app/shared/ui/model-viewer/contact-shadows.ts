import * as THREE from 'three';
import { HorizontalBlurShader } from 'three/examples/jsm/shaders/HorizontalBlurShader.js';
import { VerticalBlurShader } from 'three/examples/jsm/shaders/VerticalBlurShader.js';

/**
 * Capa para piezas que se ven pero no proyectan sombra de contacto (p. ej., el césped dentro de
 * la caja). La cámara del visor la incluye; la cámara de sombra solo ve la capa 0.
 */
export const SHADOWLESS_LAYER = 1;

export interface ContactShadowsOptions {
  opacity: number;
  /** Ancho y fondo del plano de sombra. */
  scale: number;
  blur: number;
  /** Distancia máxima a la que un objeto todavía proyecta sombra. */
  far: number;
  resolution: number;
  color: THREE.ColorRepresentation;
}

/**
 * Sombra de contacto suave bajo el modelo: port de `<ContactShadows />` de drei.
 * Renderiza la profundidad de la escena desde abajo, la desenfoca y la pinta en un plano.
 */
export class ContactShadows extends THREE.Group {
  private readonly target: THREE.WebGLRenderTarget;
  private readonly targetBlur: THREE.WebGLRenderTarget;
  private readonly plane: THREE.PlaneGeometry;
  private readonly blurPlane: THREE.Mesh;
  private readonly shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly depthMaterial: THREE.MeshDepthMaterial;
  private readonly horizontalBlur: THREE.ShaderMaterial;
  private readonly verticalBlur: THREE.ShaderMaterial;
  private readonly camera: THREE.OrthographicCamera;
  private readonly blur: number;

  constructor({ opacity, scale, blur, far, resolution, color }: ContactShadowsOptions) {
    super();
    this.blur = blur;
    this.rotation.x = Math.PI / 2;

    const options = { depthBuffer: true } as const;
    this.target = new THREE.WebGLRenderTarget(resolution, resolution, options);
    this.targetBlur = new THREE.WebGLRenderTarget(resolution, resolution, options);
    this.target.texture.generateMipmaps = this.targetBlur.texture.generateMipmaps = false;

    this.plane = new THREE.PlaneGeometry(scale, scale).rotateX(Math.PI / 2);

    // El plano de desenfoque vive junto a la cámara de sombra, de cara a ella.
    this.blurPlane = new THREE.Mesh(this.plane);
    this.blurPlane.rotation.x = -Math.PI / 2;
    this.blurPlane.visible = false;

    this.depthMaterial = new THREE.MeshDepthMaterial();
    this.depthMaterial.depthTest = this.depthMaterial.depthWrite = false;
    const shadowColor = new THREE.Color(color);
    this.depthMaterial.onBeforeCompile = (shader) => {
      shader.uniforms['ucolor'] = { value: shadowColor };
      shader.fragmentShader = shader.fragmentShader
        .replace('void main() {', 'uniform vec3 ucolor;\nvoid main() {')
        .replace(
          'vec4( vec3( 1.0 - fragCoordZ ), opacity );',
          'vec4( ucolor * fragCoordZ * 2.0, ( 1.0 - fragCoordZ ) * 1.0 );',
        );
    };

    this.horizontalBlur = new THREE.ShaderMaterial({
      ...HorizontalBlurShader,
      uniforms: THREE.UniformsUtils.clone(HorizontalBlurShader.uniforms),
    });
    this.verticalBlur = new THREE.ShaderMaterial({
      ...VerticalBlurShader,
      uniforms: THREE.UniformsUtils.clone(VerticalBlurShader.uniforms),
    });
    this.horizontalBlur.depthTest = this.verticalBlur.depthTest = false;

    this.shadow = new THREE.Mesh(
      this.plane,
      new THREE.MeshBasicMaterial({
        transparent: true,
        map: this.target.texture,
        opacity,
        depthWrite: false,
      }),
    );
    this.shadow.scale.set(1, -1, 1);
    this.shadow.rotation.set(-Math.PI / 2, 0, 0);

    this.camera = new THREE.OrthographicCamera(
      -scale / 2,
      scale / 2,
      scale / 2,
      -scale / 2,
      0,
      far,
    );

    this.add(this.shadow, this.camera, this.blurPlane);
  }

  /**
   * Compila en paralelo los shaders de la sombra (profundidad, desenfoque y plano), para que el
   * primer cuadro no se detenga a compilarlos. Las mallas temporales solo sirven de soporte.
   */
  async compileAsync(renderer: THREE.WebGLRenderer, scene: THREE.Scene): Promise<void> {
    const instanced = new THREE.InstancedMesh(this.plane, this.depthMaterial, 1);
    const offscreen = new THREE.Group().add(
      new THREE.Mesh(this.plane, this.depthMaterial),
      instanced,
      new THREE.Mesh(this.plane, this.horizontalBlur),
      new THREE.Mesh(this.plane, this.verticalBlur),
    );
    // Profundidad y desenfoque se dibujan en el destino de la sombra; el plano, en el lienzo.
    const previousTarget = renderer.getRenderTarget();
    renderer.setRenderTarget(this.target);
    const offscreenReady = renderer.compileAsync(offscreen, this.camera, scene);
    renderer.setRenderTarget(previousTarget);
    const shadowReady = renderer.compileAsync(this.shadow, this.camera, scene);
    await Promise.all([offscreenReady, shadowReady]);
    instanced.dispose();
  }

  /** Vuelve a calcular la sombra. Llamar antes de renderizar el cuadro. */
  update(renderer: THREE.WebGLRenderer, scene: THREE.Scene): void {
    const background = scene.background;
    const override = scene.overrideMaterial;
    const previousTarget = renderer.getRenderTarget();

    scene.background = null;
    scene.overrideMaterial = this.depthMaterial;
    this.shadow.visible = false;
    renderer.setRenderTarget(this.target);
    renderer.clear();
    renderer.render(scene, this.camera);
    this.shadow.visible = true;
    scene.overrideMaterial = override;

    this.blurShadows(renderer, this.blur);
    this.blurShadows(renderer, this.blur * 0.4);

    renderer.setRenderTarget(previousTarget);
    scene.background = background;
  }

  private blurShadows(renderer: THREE.WebGLRenderer, blur: number): void {
    this.blurPlane.visible = true;

    this.blurPlane.material = this.horizontalBlur;
    this.horizontalBlur.uniforms['tDiffuse'].value = this.target.texture;
    this.horizontalBlur.uniforms['h'].value = blur / 256;
    renderer.setRenderTarget(this.targetBlur);
    renderer.render(this.blurPlane, this.camera);

    this.blurPlane.material = this.verticalBlur;
    this.verticalBlur.uniforms['tDiffuse'].value = this.targetBlur.texture;
    this.verticalBlur.uniforms['v'].value = blur / 256;
    renderer.setRenderTarget(this.target);
    renderer.render(this.blurPlane, this.camera);

    this.blurPlane.visible = false;
  }

  override dispose(): void {
    this.target.dispose();
    this.targetBlur.dispose();
    this.plane.dispose();
    this.depthMaterial.dispose();
    this.horizontalBlur.dispose();
    this.verticalBlur.dispose();
    this.shadow.material.dispose();
    this.removeFromParent();
  }
}
