import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ContactShadows, SHADOWLESS_LAYER } from './contact-shadows';

/**
 * Visor 3D interactivo: port a Angular + three.js del `<ModelViewer />` de React Bits
 * (mismas props, mismos valores por defecto y el mismo comportamiento).
 *
 * Extras respecto al original:
 * - `loader`: en vez de una URL, una función que construye el modelo con el renderer del visor
 *   (la usan los balones, cuyas texturas se generan en la GPU).
 * - `label`: texto alternativo del visor para lectores de pantalla.
 * - Al cambiar de modelo, el anterior se mantiene hasta que el nuevo está listo.
 * - Piezas elegibles: si el modelo trae un `InteractiveModel` en `userData['interactive']`, el
 *   visor le pasa el rayo del puntero, emite `itemHover` / `itemPick` y le aplica `activeItem`.
 *
 * Solo funciona en el navegador: úsalo dentro de un bloque `@defer`.
 */

export type ModelViewerEnvironment =
  | 'apartment'
  | 'city'
  | 'dawn'
  | 'forest'
  | 'lobby'
  | 'night'
  | 'park'
  | 'studio'
  | 'sunset'
  | 'warehouse'
  | 'none';

export type ModelViewerIntro = 'rise' | 'spin' | 'fade' | 'none';

/** Construye el modelo con el renderer del visor. */
export type ModelLoader = (renderer: THREE.WebGLRenderer) => Promise<THREE.Object3D>;

/**
 * Modelo con piezas que se pueden señalar y elegir (los balones de la caja de colección).
 * Va en `object.userData['interactive']`.
 */
export interface InteractiveModel {
  /** Id de la pieza bajo el rayo (en coordenadas de mundo) o `null`. */
  pick(ray: THREE.Ray): string | null;
  /** Pieza destacada (o ninguna). */
  setActive(id: string | null): void;
  /** Avanza sus animaciones; devuelve `true` mientras necesite más cuadros. */
  animate(delta: number): boolean;
}

/** Clic o toque sobre el modelo (sin arrastrar): la pieza elegida y con qué se eligió. */
export interface ModelItemPick {
  id: string | null;
  pointerType: string;
}

/** Más movimiento que esto (en px) entre presionar y soltar ya es arrastrar, no un clic. */
const CLICK_SLOP = 8;
/** Y más tiempo que esto (en ms) tampoco es un clic. */
const CLICK_MS = 600;

type Bounds = { scale: number; center: THREE.Vector3; radius: number; floor: number };

type Motion = {
  yaw: number;
  pitch: number;
  yawVelocity: number;
  pitchVelocity: number;
  zoom: number;
  zoomGoal: number;
  tiltX: number;
  tiltY: number;
  tiltGoalX: number;
  tiltGoalY: number;
  spinSpeed: number;
  idle: number;
  dragging: boolean;
  intro: number;
  clock: number;
  reset: { yaw: number; pitch: number } | null;
};

const FOV = 30;
const INTRO_SECONDS = 1.3;
const DRAG_SPEED = 0.0065;
const PITCH_LIMIT = (65 * Math.PI) / 180;
/** Resolución máxima del lienzo (píxeles físicos por píxel CSS). */
const MAX_PIXEL_RATIO = 2;
/** Si el promedio de cuadros pasa de esto (≈ 25 fps), se baja la resolución para recuperar fluidez. */
const SLOW_FRAME_MS = 40;
/** Cuadros que se promedian antes de decidir. */
const FRAME_SAMPLES = 90;

/** Los mismos HDRI que usan los presets de drei. `studio` se genera localmente (sin red). */
const HDRI_BASE =
  'https://raw.githack.com/pmndrs/drei-assets/456060a26bbeb8fdf79326f224b6d99b8bcce736/hdri/';
const HDRI_FILES: Record<Exclude<ModelViewerEnvironment, 'studio' | 'none'>, string> = {
  apartment: 'lebombo_1k.hdr',
  city: 'potsdamer_platz_1k.hdr',
  dawn: 'kiara_1_dawn_1k.hdr',
  forest: 'forest_slope_1k.hdr',
  lobby: 'st_fagans_interior_1k.hdr',
  night: 'dikhololo_night_1k.hdr',
  park: 'rooitou_park_1k.hdr',
  sunset: 'venice_sunset_1k.hdr',
  warehouse: 'empty_warehouse_01_1k.hdr',
};

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const cssSize = (value: number | string) => (typeof value === 'number' ? `${value}px` : value);

const measure = (object: THREE.Object3D): Bounds => {
  const box = new THREE.Box3().setFromObject(object);
  const extent = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const scale = 2 / Math.max(extent.x, extent.y, extent.z, 0.0001);
  return { scale, center, radius: (extent.length() / 2) * scale, floor: (extent.y / 2) * scale };
};

/** Libera geometrías, materiales y texturas de un modelo. */
export function disposeObject(object: THREE.Object3D): void {
  object.traverse((child) => {
    const mesh = child as THREE.Mesh;
    mesh.geometry?.dispose();
    const materials = Array.isArray(mesh.material)
      ? mesh.material
      : mesh.material
        ? [mesh.material]
        : [];
    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof THREE.Texture) value.dispose();
      }
      material.dispose();
    }
  });
  (object.userData['dispose'] as (() => void) | undefined)?.();
}

async function loadFromUrl(url: string): Promise<THREE.Object3D> {
  const extension = (url.split('?')[0].split('.').pop() ?? '').toLowerCase();
  if (extension === 'fbx') {
    const { FBXLoader } = await import('three/examples/jsm/loaders/FBXLoader.js');
    return new FBXLoader().loadAsync(url);
  }
  if (extension === 'obj') {
    const { OBJLoader } = await import('three/examples/jsm/loaders/OBJLoader.js');
    return new OBJLoader().loadAsync(url);
  }
  const [{ GLTFLoader }, { DRACOLoader }, { MeshoptDecoder }] = await Promise.all([
    import('three/examples/jsm/loaders/GLTFLoader.js'),
    import('three/examples/jsm/loaders/DRACOLoader.js'),
    import('three/examples/jsm/libs/meshopt_decoder.module.js'),
  ]);
  const draco = new DRACOLoader().setDecoderPath(
    'https://www.gstatic.com/draco/versioned/decoders/1.5.5/',
  );
  const loader = new GLTFLoader().setDRACOLoader(draco).setMeshoptDecoder(MeshoptDecoder);
  try {
    const gltf = await loader.loadAsync(url);
    return gltf.scene;
  } finally {
    draco.dispose();
  }
}

@Component({
  selector: 'app-model-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<canvas
    #canvas
    class="canvas"
    [class.is-ready]="ready() || intro() === 'none'"
    [class.no-intro]="intro() === 'none'"
    [class.can-drag]="dragRotate()"
  ></canvas>`,
  styleUrl: './model-viewer.css',
  host: {
    '[style.width]': 'cssWidth()',
    '[style.height]': 'cssHeight()',
    '[attr.role]': 'label() ? "img" : null',
    '[attr.aria-label]': 'label() || null',
  },
})
export class ModelViewer {
  // --- Props (mismos nombres y valores por defecto que el componente de React Bits) ---
  readonly url = input('');
  readonly loader = input<ModelLoader | null>(null);
  readonly width = input<number | string>(400);
  readonly height = input<number | string>(400);
  readonly environment = input<ModelViewerEnvironment>('studio');
  readonly environmentIntensity = input(1);
  readonly exposure = input(1);
  readonly autoRotate = input(true);
  readonly autoRotateSpeed = input(0.4);
  readonly autoRotateDelay = input(2);
  readonly dragRotate = input(true);
  readonly turntable = input(false);
  readonly zoom = input(true);
  readonly minZoom = input(0.7);
  readonly maxZoom = input(2);
  readonly hoverTilt = input(0.15);
  readonly float = input(0.3);
  readonly shadow = input(true);
  readonly shadowOpacity = input(0.45);
  readonly intro = input<ModelViewerIntro>('rise');
  readonly startAngle = input(-30);
  readonly tilt = input(10);
  readonly offsetX = input(0);
  readonly offsetY = input(0);
  readonly fit = input(0.8);
  readonly resetOnDoubleClick = input(true);
  readonly label = input('');
  /** Pieza destacada del modelo interactivo (ver `InteractiveModel`). */
  readonly activeItem = input<string | null>(null);

  /** Se emite cada vez que un modelo termina de cargar y se muestra. */
  readonly modelLoaded = output<void>();
  /**
   * Se emite si no hay WebGL o si el primer modelo no se pudo cargar: quien lo use muestra
   * su imagen de respaldo en lugar de quedarse en el indicador de carga.
   */
  readonly loadFailed = output<void>();
  /** Pieza bajo el ratón o el lápiz (o `null` al salir de ella). */
  readonly itemHover = output<string | null>();
  /** Clic o toque sin arrastrar sobre el modelo interactivo. */
  readonly itemPick = output<ModelItemPick>();

  protected readonly ready = signal(false);
  protected readonly cssWidth = computed(() => cssSize(this.width()));
  protected readonly cssHeight = computed(() => cssSize(this.height()));

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private renderer: THREE.WebGLRenderer | null = null;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.01, 100);
  private readonly place = new THREE.Group();
  private readonly floatGroup = new THREE.Group();
  private readonly tiltGroup = new THREE.Group();
  private readonly spinGroup = new THREE.Group();
  private readonly fitGroup = new THREE.Group();
  private object: THREE.Object3D | null = null;
  private bounds: Bounds | null = null;
  private shadows: ContactShadows | null = null;
  private motion: Motion | null = null;
  private size = { width: 1, height: 1 };
  private frame = 0;
  private lastTime = 0;
  private pixelRatio = 1;
  /** Medición de fluidez: suma y cantidad de intervalos entre cuadros, y cuadros de calentamiento. */
  private frameTotal = 0;
  private frameCount = 0;
  private warmup = 0;
  private visible = true;
  private destroyed = false;
  private loadToken = 0;
  private pmrem: THREE.PMREMGenerator | null = null;
  private studioTexture: THREE.Texture | null = null;
  private hdrTexture: THREE.Texture | null = null;
  private environmentToken = 0;
  private hoverId: string | null = null;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly cleanup: (() => void)[] = [];
  private readonly reducedMotion =
    typeof window !== 'undefined' &&
    !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  constructor() {
    this.place.add(this.floatGroup);
    this.floatGroup.add(this.tiltGroup);
    this.tiltGroup.add(this.spinGroup);
    this.spinGroup.add(this.fitGroup);
    this.scene.add(this.place);
    const light = new THREE.DirectionalLight(0xffffff, 0.6);
    light.position.set(3, 5, 4);
    this.scene.add(light);
    // La cámara del visor ve también las piezas sin sombra de contacto (ver ContactShadows).
    this.camera.layers.enable(SHADOWLESS_LAYER);

    afterNextRender(() => this.init());
    inject(DestroyRef).onDestroy(() => this.destroy());
  }

  /**
   * Devuelve el cuadro actual como data URL (igual que `ref.capture()` del original).
   * Pinta justo antes de leer: así el lienzo no necesita `preserveDrawingBuffer`, que es más lento.
   */
  capture(type = 'image/png'): string | null {
    const renderer = this.renderer;
    if (!renderer) return null;
    this.shadows?.update(renderer, this.scene);
    renderer.render(this.scene, this.camera);
    return renderer.domElement.toDataURL(type);
  }

  private init(): void {
    const canvas = this.canvas().nativeElement;
    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
      });
    } catch {
      // Sin WebGL: el componente que lo use muestra su imagen de respaldo.
      this.loadFailed.emit();
      return;
    }
    const renderer = this.renderer;
    renderer.setClearColor(0x000000, 0);
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    renderer.setPixelRatio(this.pixelRatio);
    this.pmrem = new THREE.PMREMGenerator(renderer);

    this.observe();
    this.listen(canvas);

    // Ajustes que cambian en caliente.
    effect(
      () => {
        renderer.toneMapping = THREE.NeutralToneMapping;
        renderer.toneMappingExposure = this.exposure();
        this.invalidate();
      },
      { injector: this.injector },
    );
    effect(
      () => {
        const environment = this.environment();
        const intensity = this.environmentIntensity();
        untracked(() => this.applyEnvironment(environment, intensity));
      },
      { injector: this.injector },
    );
    effect(
      () => {
        this.shadow();
        this.shadowOpacity();
        untracked(() => this.rebuildShadows());
      },
      { injector: this.injector },
    );
    effect(
      () => {
        const loader = this.loader();
        const url = this.url();
        untracked(() => void this.load(loader, url));
      },
      { injector: this.injector },
    );
    effect(
      () => {
        const id = this.activeItem();
        untracked(() => {
          this.interactive()?.setActive(id);
          this.invalidate();
        });
      },
      { injector: this.injector },
    );
    effect(
      () => {
        // Cualquier otro ajuste: basta con pintar de nuevo.
        this.fit();
        this.offsetX();
        this.offsetY();
        this.autoRotate();
        this.float();
        this.invalidate();
      },
      { injector: this.injector },
    );
  }

  // ---------------------------------------------------------------------------
  // Carga y montaje del modelo
  // ---------------------------------------------------------------------------

  private async load(loader: ModelLoader | null, url: string): Promise<void> {
    const renderer = this.renderer;
    if (!renderer || (!loader && !url)) return;
    const token = ++this.loadToken;
    const current = () => token === this.loadToken && !this.destroyed;
    let object: THREE.Object3D | null = null;
    let shadows: ContactShadows | null = null;
    const discard = () => {
      if (object) disposeObject(object);
      shadows?.dispose();
    };
    try {
      object = loader ? await loader(renderer) : await loadFromUrl(url);
      if (!current()) return discard();
      // Compila los shaders (modelo y sombra) en paralelo antes de mostrarlo: así el primer
      // cuadro no congela la página.
      const bounds = measure(object);
      shadows = this.shadow() ? this.createShadows(bounds) : null;
      await Promise.all([
        renderer.compileAsync(object, this.camera, this.scene),
        shadows?.compileAsync(renderer, this.scene),
      ]);
      if (!current()) return discard();
      this.mount(object, bounds, shadows);
    } catch (error) {
      discard();
      console.error('[ModelViewer] No se pudo cargar el modelo', error);
      // Si ya hay un modelo en pantalla, se queda; si no, se avisa para mostrar el respaldo.
      if (current() && !this.object) this.loadFailed.emit();
    }
  }

  private mount(object: THREE.Object3D, bounds: Bounds, shadows: ContactShadows | null): void {
    if (this.object) {
      this.fitGroup.remove(this.object);
      disposeObject(this.object);
    }
    this.object = object;
    this.bounds = bounds;
    const { scale, center } = this.bounds;
    this.fitGroup.scale.setScalar(scale);
    this.fitGroup.position.set(-center.x * scale, -center.y * scale, -center.z * scale);
    this.fitGroup.add(object);
    this.hoverId = null;
    this.interactive()?.setActive(this.activeItem());

    if (!this.motion) {
      this.motion = {
        yaw: toRadians(this.startAngle()),
        pitch: toRadians(this.tilt()),
        yawVelocity: 0,
        pitchVelocity: 0,
        zoom: 1,
        zoomGoal: 1,
        tiltX: 0,
        tiltY: 0,
        tiltGoalX: 0,
        tiltGoalY: 0,
        spinSpeed: 0,
        idle: 0,
        dragging: false,
        intro: 0,
        clock: 0,
        reset: null,
      };
    }
    this.motion.intro = this.intro() === 'none' ? 1 : 0;

    if (shadows) this.placeShadows(shadows);
    else this.rebuildShadows();
    this.warmup = 60;
    this.ready.set(true);
    this.modelLoaded.emit();
    this.invalidate();
  }

  private rebuildShadows(): void {
    this.shadows?.dispose();
    this.shadows = null;
    const bounds = this.bounds;
    if (!bounds || !this.shadow()) {
      this.invalidate();
      return;
    }
    this.placeShadows(this.createShadows(bounds));
  }

  private createShadows(bounds: Bounds): ContactShadows {
    const shadows = new ContactShadows({
      opacity: this.shadowOpacity(),
      scale: bounds.radius * 4,
      blur: 2.6,
      far: bounds.floor * 2 + 0.5,
      resolution: 512,
      color: '#000000',
    });
    shadows.position.set(0, -bounds.floor - 0.08, 0);
    return shadows;
  }

  private placeShadows(shadows: ContactShadows): void {
    this.shadows?.dispose();
    this.shadows = shadows;
    this.place.add(shadows);
    this.invalidate();
  }

  private async applyEnvironment(
    environment: ModelViewerEnvironment,
    intensity: number,
  ): Promise<void> {
    const token = ++this.environmentToken;
    this.scene.environmentIntensity = intensity;
    if (environment === 'none') {
      this.scene.environment = null;
    } else if (environment === 'studio') {
      this.studioTexture ??= this.pmrem!.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = this.studioTexture;
    } else {
      // Mientras llega el HDRI se mantiene la iluminación anterior (como el fallback del original).
      try {
        const { HDRLoader } = await import('three/examples/jsm/loaders/HDRLoader.js');
        const texture = await new HDRLoader().loadAsync(HDRI_BASE + HDRI_FILES[environment]);
        if (token !== this.environmentToken || this.destroyed) {
          texture.dispose();
          return;
        }
        texture.mapping = THREE.EquirectangularReflectionMapping;
        this.hdrTexture?.dispose();
        this.hdrTexture = texture;
        this.scene.environment = texture;
      } catch (error) {
        console.error('[ModelViewer] No se pudo cargar el entorno', error);
      }
    }
    this.invalidate();
  }

  // ---------------------------------------------------------------------------
  // Bucle de render bajo demanda (equivale a frameloop="demand")
  // ---------------------------------------------------------------------------

  private readonly invalidate = () => {
    if (this.frame || !this.renderer || this.destroyed) return;
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly tick = (time: number) => {
    this.frame = 0;
    const renderer = this.renderer;
    if (!renderer) return;
    const delta = this.lastTime ? (time - this.lastTime) / 1000 : 0;
    this.lastTime = time;
    this.adaptResolution(delta * 1000);
    this.update(delta);
    this.shadows?.update(renderer, this.scene);
    renderer.render(this.scene, this.camera);
  };

  private update(delta: number): void {
    const m = this.motion;
    const bounds = this.bounds;
    if (!m || !bounds) return;
    const dt = Math.min(delta, 0.05);
    m.clock += dt;
    m.idle += dt;
    const reduce = this.reducedMotion;
    const startAngle = this.startAngle();
    const tilt = this.tilt();
    const turntable = this.turntable();
    const autoRotate = this.autoRotate();
    const float = Math.max(0, this.float());

    if (m.intro < 1) m.intro = reduce ? 1 : Math.min(1, m.intro + dt / INTRO_SECONDS);
    const eased = 1 - Math.pow(1 - m.intro, 3);

    if (m.reset) {
      m.yaw += (m.reset.yaw - m.yaw) * (1 - Math.exp(-dt * 7));
      m.pitch += (m.reset.pitch - m.pitch) * (1 - Math.exp(-dt * 7));
      if (Math.abs(m.reset.yaw - m.yaw) < 0.001 && Math.abs(m.reset.pitch - m.pitch) < 0.001)
        m.reset = null;
    } else if (!m.dragging) {
      const decay = Math.exp(-dt * 4.5);
      m.yaw += m.yawVelocity * dt;
      m.pitch = THREE.MathUtils.clamp(m.pitch + m.pitchVelocity * dt, -PITCH_LIMIT, PITCH_LIMIT);
      m.yawVelocity *= decay;
      m.pitchVelocity *= decay;
      if (turntable) m.pitch += (toRadians(tilt) - m.pitch) * (1 - Math.exp(-dt * 4));
    }

    const spinning =
      autoRotate && !reduce && !m.dragging && m.idle > Math.max(0, this.autoRotateDelay());
    m.spinSpeed +=
      ((spinning ? this.autoRotateSpeed() : 0) - m.spinSpeed) * (1 - Math.exp(-dt * 2));
    m.yaw += m.spinSpeed * dt;

    m.zoom += (m.zoomGoal - m.zoom) * (1 - Math.exp(-dt * 8));
    m.tiltX += (m.tiltGoalX - m.tiltX) * (1 - Math.exp(-dt * 6));
    m.tiltY += (m.tiltGoalY - m.tiltY) * (1 - Math.exp(-dt * 6));

    const camera = this.camera;
    const aspect = this.size.width / Math.max(this.size.height, 1);
    const halfView = Math.tan(toRadians(FOV) / 2);
    const fitDistance =
      bounds.radius / (Math.max(this.fit(), 0.05) * halfView * Math.min(1, aspect));
    const distance = fitDistance / m.zoom;
    camera.aspect = aspect;
    camera.position.set(0, 0, distance);
    camera.near = distance / 50;
    camera.far = distance * 50;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();

    const halfHeight = fitDistance * halfView;
    this.place.position.set(this.offsetX() * halfHeight * aspect, this.offsetY() * halfHeight, 0);

    const intro = this.intro();
    const rise = intro === 'rise' ? (1 - eased) * -0.45 : 0;
    const grow = intro === 'rise' ? 0.9 + 0.1 * eased : 1;
    const twist =
      intro === 'spin' ? (1 - eased) * -Math.PI * 1.2 : intro === 'rise' ? (1 - eased) * -0.5 : 0;
    const bob = reduce ? 0 : Math.sin(m.clock * 1.3) * float * 0.06;
    this.floatGroup.position.y = rise + bob;
    this.floatGroup.scale.setScalar(grow);
    this.tiltGroup.rotation.set(m.tiltX, m.tiltY, 0);
    this.spinGroup.rotation.set(m.pitch, m.yaw + twist, 0, 'YXZ');
    const animating = this.interactive()?.animate(dt) ?? false;

    // La intro "fade" funde el modelo con la opacidad del lienzo (ver CSS).
    const settling =
      m.intro < 1 ||
      m.dragging ||
      !!m.reset ||
      Math.abs(m.yawVelocity) + Math.abs(m.pitchVelocity) > 0.0005 ||
      Math.abs(m.zoomGoal - m.zoom) > 0.0005 ||
      Math.abs(m.tiltGoalX - m.tiltX) + Math.abs(m.tiltGoalY - m.tiltY) > 0.0005 ||
      m.spinSpeed > 0.0005 ||
      animating ||
      (autoRotate && !reduce) ||
      (float > 0 && !reduce);
    if (settling && this.visible) this.invalidate();
  }

  /**
   * Resolución adaptativa: si el equipo no alcanza ≈ 25 fps de forma sostenida, baja la
   * resolución del lienzo por pasos (hasta 1×). Nunca la sube de nuevo, para no oscilar.
   */
  private adaptResolution(deltaMs: number): void {
    const renderer = this.renderer;
    // Solo cuadros seguidos: una pausa (fuera de pantalla, pestaña oculta) no cuenta.
    if (!renderer || deltaMs <= 0 || deltaMs > 250 || this.pixelRatio <= 1) return;
    if (this.warmup > 0) {
      this.warmup--;
      return;
    }
    this.frameTotal += deltaMs;
    this.frameCount++;
    if (this.frameCount < FRAME_SAMPLES) return;
    const average = this.frameTotal / this.frameCount;
    this.frameTotal = 0;
    this.frameCount = 0;
    if (average > SLOW_FRAME_MS) {
      this.pixelRatio = Math.max(1, this.pixelRatio - 0.25);
      renderer.setPixelRatio(this.pixelRatio);
      this.warmup = 30;
    }
  }

  // ---------------------------------------------------------------------------
  // Tamaño y visibilidad
  // ---------------------------------------------------------------------------

  private observe(): void {
    const element = this.host.nativeElement;
    const resize = new ResizeObserver(() => {
      const width = Math.max(1, element.clientWidth);
      const height = Math.max(1, element.clientHeight);
      this.size = { width, height };
      this.renderer?.setSize(width, height, false);
      this.invalidate();
    });
    resize.observe(element);

    const intersection = new IntersectionObserver((entries) => {
      this.visible = entries.some((entry) => entry.isIntersecting);
      if (this.visible) this.invalidate();
    });
    intersection.observe(element);

    this.cleanup.push(() => {
      resize.disconnect();
      intersection.disconnect();
    });
  }

  // ---------------------------------------------------------------------------
  // Interacción: arrastrar, inercia, pellizco, Ctrl/Cmd + rueda, doble clic
  // ---------------------------------------------------------------------------

  private interactive(): InteractiveModel | null {
    return (this.object?.userData['interactive'] as InteractiveModel | undefined) ?? null;
  }

  /** Pieza del modelo interactivo bajo un punto de la pantalla. */
  private pickAt(element: HTMLCanvasElement, clientX: number, clientY: number): string | null {
    const model = this.interactive();
    if (!model) return null;
    const rect = element.getBoundingClientRect();
    this.pointer.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return model.pick(this.raycaster.ray);
  }

  private setHover(element: HTMLCanvasElement, id: string | null): void {
    if (id === this.hoverId) return;
    this.hoverId = id;
    // Cursor de mano sobre un balón: así se descubre que se puede elegir.
    element.style.cursor = id ? 'pointer' : '';
    this.itemHover.emit(id);
  }

  private listen(element: HTMLCanvasElement): void {
    const pointers = new Map<number, { x: number; y: number; t: number }>();
    /** Dónde y cuándo empezó la pulsación actual, para distinguir un clic de un arrastre. */
    let press: { id: number; x: number; y: number; t: number } | null = null;
    let pinchStart = 0;
    let zoomStart = 1;
    const motion = () => this.motion;

    const onDown = (event: PointerEvent) => {
      const m = motion();
      if (!m) return;
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY, t: event.timeStamp });
      press =
        pointers.size === 1 && (event.pointerType !== 'mouse' || event.button === 0)
          ? { id: event.pointerId, x: event.clientX, y: event.clientY, t: event.timeStamp }
          : null;
      if (pointers.size === 2 && this.zoom()) {
        const [a, b] = [...pointers.values()];
        pinchStart = Math.hypot(a.x - b.x, a.y - b.y);
        zoomStart = m.zoomGoal;
        m.dragging = false;
      } else if (
        pointers.size === 1 &&
        this.dragRotate() &&
        (event.pointerType !== 'mouse' || event.button === 0)
      ) {
        m.dragging = true;
        m.yawVelocity = 0;
        m.pitchVelocity = 0;
        element.setPointerCapture?.(event.pointerId);
        element.classList.add('is-dragging');
        element.style.cursor = '';
      }
      m.idle = 0;
      this.invalidate();
    };

    const onMove = (event: PointerEvent) => {
      const m = motion();
      if (!m) return;
      const rect = element.getBoundingClientRect();
      const hoverTilt = Math.max(0, this.hoverTilt());
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
        const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;
        m.tiltGoalX = ny * hoverTilt * 0.6;
        m.tiltGoalY = nx * hoverTilt;
        if (pointers.size === 0 && this.interactive()) {
          this.setHover(element, this.pickAt(element, event.clientX, event.clientY));
        }
      }
      const last = pointers.get(event.pointerId);
      if (last) {
        const dx = event.clientX - last.x;
        const dy = event.clientY - last.y;
        const elapsed = Math.max((event.timeStamp - last.t) / 1000, 1 / 240);
        last.x = event.clientX;
        last.y = event.clientY;
        last.t = event.timeStamp;
        if (pointers.size === 2 && this.zoom() && pinchStart > 0) {
          const [a, b] = [...pointers.values()];
          const distance = Math.hypot(a.x - b.x, a.y - b.y);
          m.zoomGoal = THREE.MathUtils.clamp(
            (zoomStart * distance) / pinchStart,
            ...this.zoomRange(),
          );
        } else if (m.dragging) {
          m.yaw += dx * DRAG_SPEED;
          m.yawVelocity = m.yawVelocity * 0.4 + ((dx * DRAG_SPEED) / elapsed) * 0.6;
          if (!this.turntable()) {
            m.pitch = THREE.MathUtils.clamp(m.pitch + dy * DRAG_SPEED, -PITCH_LIMIT, PITCH_LIMIT);
            m.pitchVelocity = m.pitchVelocity * 0.4 + ((dy * DRAG_SPEED) / elapsed) * 0.6;
          }
          m.idle = 0;
        }
      }
      this.invalidate();
    };

    const onUp = (event: PointerEvent) => {
      const m = motion();
      if (!m) return;
      const last = pointers.get(event.pointerId);
      if (last && event.timeStamp - last.t > 80) {
        m.yawVelocity = 0;
        m.pitchVelocity = 0;
      }
      pointers.delete(event.pointerId);
      if (pointers.size < 2) pinchStart = 0;
      if (pointers.size === 0) {
        m.dragging = false;
        element.classList.remove('is-dragging');
        if (this.hoverId) element.style.cursor = 'pointer';
      }
      // Clic o toque sin arrastrar: elige la pieza que haya debajo (o ninguna).
      const tap =
        press &&
        press.id === event.pointerId &&
        event.type === 'pointerup' &&
        pointers.size === 0 &&
        Math.hypot(event.clientX - press.x, event.clientY - press.y) < CLICK_SLOP &&
        event.timeStamp - press.t < CLICK_MS;
      press = null;
      if (tap && this.interactive()) {
        this.itemPick.emit({
          id: this.pickAt(element, event.clientX, event.clientY),
          pointerType: event.pointerType,
        });
      }
      this.invalidate();
    };

    const onLeave = (event: PointerEvent) => {
      const m = motion();
      if (!m) return;
      m.tiltGoalX = 0;
      m.tiltGoalY = 0;
      if (event.pointerType === 'mouse' || event.pointerType === 'pen')
        this.setHover(element, null);
      this.invalidate();
    };

    const onWheel = (event: WheelEvent) => {
      const m = motion();
      if (!m || !this.zoom() || !(event.ctrlKey || event.metaKey)) return;
      event.preventDefault();
      m.zoomGoal = THREE.MathUtils.clamp(
        m.zoomGoal * Math.exp(-event.deltaY * 0.01),
        ...this.zoomRange(),
      );
      m.idle = 0;
      this.invalidate();
    };

    const onDoubleClick = () => {
      const m = motion();
      if (!m || !this.resetOnDoubleClick()) return;
      const start = toRadians(this.startAngle());
      const turns = Math.round((m.yaw - start) / (Math.PI * 2));
      m.reset = { yaw: start + turns * Math.PI * 2, pitch: toRadians(this.tilt()) };
      m.zoomGoal = 1;
      m.yawVelocity = 0;
      m.pitchVelocity = 0;
      m.idle = 0;
      this.invalidate();
    };

    element.addEventListener('pointerdown', onDown);
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerup', onUp);
    element.addEventListener('pointercancel', onUp);
    element.addEventListener('pointerleave', onLeave);
    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('dblclick', onDoubleClick);
    this.cleanup.push(() => {
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerup', onUp);
      element.removeEventListener('pointercancel', onUp);
      element.removeEventListener('pointerleave', onLeave);
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('dblclick', onDoubleClick);
    });
  }

  private zoomRange(): [number, number] {
    const min = this.minZoom();
    const max = this.maxZoom();
    return [Math.min(min, max), Math.max(min, max)];
  }

  private destroy(): void {
    this.destroyed = true;
    if (this.frame) cancelAnimationFrame(this.frame);
    for (const fn of this.cleanup) fn();
    if (this.object) disposeObject(this.object);
    this.shadows?.dispose();
    this.studioTexture?.dispose();
    this.hdrTexture?.dispose();
    this.pmrem?.dispose();
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    }
    this.renderer = null;
  }
}
