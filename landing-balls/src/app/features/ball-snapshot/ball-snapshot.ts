import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import { SITE } from '../../core/config/site.config';
import { BallCatalog } from '../../core/services/ball-catalog';
import { Seo } from '../../core/seo/seo';
import { BALL_RADIUS, createBallMesh } from '../../shared/ui/presentation-3d/ball-model';
import {
  BallDesign,
  GIFT_BALL_DESIGN,
  GIFT_BALL_SLUG,
  designFor,
} from '../../shared/ui/presentation-3d/ball-designs';
import {
  BALL_TEXTURE_WIDTHS,
  BallTextureKind,
} from '../../shared/ui/presentation-3d/ball-textures';

/** Tamaño de la foto generada, en px. */
export const SNAPSHOT_SIZE = 768;
/** Diámetro del balón respecto al lado de la foto (igual que la ilustración SVG anterior). */
export const SNAPSHOT_FILL = 0.94;

/**
 * Ruta interna (no indexable) que fotografía un balón a partir de su modelo 3D.
 * `npm run balls` la captura y guarda las imágenes del catálogo en public/balls/.
 *
 * La luz viene desde la cámara, así que el sombreado es igual en cualquier giro:
 * la portada puede hacer girar la foto y el brillo lo pone la capa SVG de `app-ball-art`.
 *
 * Con `?textura=color` o `?textura=normal` entrega en cambio la textura horneada del balón
 * (proyección equirrectangular), que la caja de colección carga ya hecha en lugar de compilar
 * un shader por balón. `obsequio` es el balón de obsequio de la caja de colección.
 */
@Component({
  selector: 'app-ball-snapshot',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas
    #canvas
    [attr.width]="size"
    [attr.height]="size"
    [attr.data-ready]="ready() ? '' : null"
  ></canvas>`,
  styles: `
    :host {
      display: block;
      background: transparent;
    }
    canvas {
      display: block;
      width: ${SNAPSHOT_SIZE}px;
      height: ${SNAPSHOT_SIZE}px;
    }
  `,
})
export class BallSnapshot {
  private readonly catalog = inject(BallCatalog);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  readonly slug = input.required<string>();
  /** `color` o `normal`: entrega la textura horneada en vez de la foto. */
  readonly textura = input<string>();

  protected readonly size = SNAPSHOT_SIZE;
  protected readonly ready = signal(false);

  constructor() {
    inject(Seo).update({
      title: `Foto del balón · ${SITE.name}`,
      description: 'Ruta interna para generar imágenes.',
      path: '/render',
      noindex: true,
    });
    afterNextRender(() => this.render());
  }

  private render(): void {
    const slug = this.slug();
    const ball = this.catalog.bySlug(slug);
    const design = slug === GIFT_BALL_SLUG ? GIFT_BALL_DESIGN : ball ? designFor(ball) : null;
    if (!design) return;
    const kind = this.textura();
    if (kind === 'color' || kind === 'normal') {
      this.renderTexture(design, kind);
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas().nativeElement,
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(SNAPSHOT_SIZE, SNAPSHOT_SIZE, false);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.toneMappingExposure = 1;

    const { mesh } = createBallMesh(design, renderer, { colorWidth: 4096 });
    const [viewX, viewY] = design.view ?? [0, 0];
    mesh.rotation.set(viewX, viewY, 0);

    const scene = new THREE.Scene();
    scene.add(mesh);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.1);
    key.position.set(0, 0, 5);
    scene.add(key);

    const half = BALL_RADIUS / SNAPSHOT_FILL;
    const camera = new THREE.OrthographicCamera(-half, half, half, -half, 0.1, 10);
    camera.position.set(0, 0, 5);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    this.ready.set(true);
  }

  /** Hornea la textura del balón y la copia tal cual al lienzo (sin luces ni tono). */
  private renderTexture(design: BallDesign, kind: BallTextureKind): void {
    const width = BALL_TEXTURE_WIDTHS[kind];
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas().nativeElement,
      antialias: false,
      alpha: false,
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(1);
    renderer.setSize(width, width / 2, false);
    // El mapa de normales guarda datos, no color: se copia sin conversión de espacio de color.
    if (kind === 'normal') renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

    const { mesh } = createBallMesh(design, renderer, {
      colorWidth: BALL_TEXTURE_WIDTHS.color,
      detailWidth: BALL_TEXTURE_WIDTHS.normal,
    });
    const map = kind === 'color' ? mesh.material.map : mesh.material.normalMap;
    const quad = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map, toneMapped: false }),
    );
    const scene = new THREE.Scene();
    scene.add(quad);
    renderer.render(scene, new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1));
    this.ready.set(true);
  }
}
