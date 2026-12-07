/**
 * Tira infinita de tarjetas en WebGL2 que se curva al moverse: la tarjeta que pasa por el centro
 * se acerca, las demás se hunden un poco, y a mayor velocidad las fotos se separan en color.
 * Al detenerse, todo vuelve a quedar plano. Las fotos se desplazan dentro de su marco al cruzar
 * la pantalla (paralaje) y las tarjetas entran una tras otra al cargar.
 *
 * Port a TypeScript, sin framework, del componente de referencia "ArcGallery" que entregó el
 * cliente. Cambios: la mueve el scroll de la página (sección fijada) y el arrastre, no la rueda
 * (para no atrapar el scroll); sin enlaces ni cursor; tipografías de la marca.
 */

export interface ArcStripItem {
  image: string;
  title: string;
  caption: string;
}

export interface ArcStripOptions {
  items: readonly ArcStripItem[];
  /** Cuánto se curva la tira al moverse rápido. 0 la deja plana. */
  curve?: number;
  /** Cuánto se separan los colores de las fotos con la velocidad. */
  split?: number;
  /** Cuánto se mueven las fotos dentro de su marco. */
  parallax?: number;
  /** Ancho de la foto dividido por su alto. */
  ratio?: number;
  /** Color de los títulos y de los textos. */
  accent: string;
  ink: string;
  /** Familias tipográficas (valor CSS de font-family). */
  titleFont: string;
  captionFont: string;
  /** Se llama cuando cambia la tarjeta más cercana al centro (0…n-1). */
  onIndex?: (index: number) => void;
  /** Se llama una vez, cuando las fotos ya cargaron y empieza la entrada. */
  onReady?: () => void;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const VERT = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCenter;
uniform vec2 uSize;
uniform float uBend;
uniform float uDist;
uniform float uReveal;
out vec2 vUv;
out float vBack;
void main() {
  // La tarjeta en píxeles de pantalla, desde el centro, con y hacia abajo. Al entrar, sube a su sitio.
  vec2 p = uCenter + aPos * uSize + vec2(0.0, (1.0 - uReveal) * uSize.y * 0.22);
  // Una loma en el centro de la pantalla: la tarjeta que pasa se acerca y las demás se hunden.
  // uBend sigue a la velocidad, así que en reposo la fila queda plana.
  float nx = p.x / (uView.x * 0.5);
  float g = exp(-pow(nx / 0.5, 2.0));
  float z = uBend * uDist * (0.2 * g - 0.1);
  float s = uDist / (uDist - z);
  gl_Position = vec4(p.x * s / (uView.x * 0.5), -p.y * s / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos + 0.5;
  vBack = clamp(-z / (uDist * 0.2), 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D uText;
uniform sampler2D uPhoto;
uniform vec2 uSize;
uniform vec4 uImg;
uniform float uRadius;
uniform float uPhotoAspect;
uniform float uPar;
uniform float uSplit;
uniform float uReveal;
in vec2 vUv;
in float vBack;
out vec4 o;

// La foto, recortada para llenar su marco con un poco de margen, desplazada por el paralaje.
vec2 photoUv(vec2 local) {
  float rect = uImg.z / uImg.w;
  vec2 fit = rect > uPhotoAspect ? vec2(1.0, uPhotoAspect / rect) : vec2(rect / uPhotoAspect, 1.0);
  fit /= 1.38;
  return (local - 0.5) * fit + 0.5 + vec2(uPar * (1.0 - fit.x) * 0.5, 0.0);
}

void main() {
  // La entrada barre la tarjeta de abajo hacia arriba, con borde suave.
  float edge = 1.0 - uReveal * 1.12;
  float shown = smoothstep(edge - 0.06, edge + 0.06, vUv.y);
  if (shown <= 0.0) discard;
  vec2 split = vec2(uSplit, 0.0);

  vec4 tc = texture(uText, vUv);
  vec4 text = vec4(texture(uText, vUv + split).r, tc.g, texture(uText, vUv - split).b, tc.a);
  text.a = max(text.a, max(text.r, text.b));

  vec2 px = vUv * uSize;
  vec2 hs = uImg.zw * 0.5;
  vec2 q = abs(px - (uImg.xy + hs)) - hs + uRadius;
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float inside = 1.0 - smoothstep(-0.75, 0.75, d);
  vec2 local = (px - uImg.xy) / uImg.zw;
  vec2 puv = photoUv(local);
  vec3 photo = vec3(texture(uPhoto, puv + split * 1.4).r, texture(uPhoto, puv).g, texture(uPhoto, puv - split * 1.4).b);

  vec4 col = vec4(photo, 1.0) * inside + text * (1.0 - inside);
  col.rgb *= 1.0 - vBack * 0.3;
  o = col * shown;
}`;

/** Líneas máximas del texto bajo la foto. */
const CAPTION_LINES = 4;

export class ArcStrip {
  private readonly gl: WebGL2RenderingContext;
  private readonly reduced: boolean;
  private disposed = false;
  private destroyFns: (() => void)[] = [];
  private wakeFn: () => void = () => undefined;

  /** Posición que pide el scroll de la página, en tarjetas. */
  private scrollGoal = 0;
  private readonly drag = { off: 0, vel: 0, down: false, x: 0, t: 0, v: 0, moved: 0, id: -1 };
  private goal = () => this.scrollGoal + this.drag.off;

  /** Devuelve null si el navegador no tiene WebGL2. */
  static create(
    pane: HTMLElement,
    canvas: HTMLCanvasElement,
    options: ArcStripOptions,
  ): ArcStrip | null {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    return new ArcStrip(pane, canvas, gl, options);
  }

  private constructor(
    private readonly pane: HTMLElement,
    private readonly el: HTMLCanvasElement,
    gl: WebGL2RenderingContext,
    private readonly opts: ArcStripOptions,
  ) {
    this.gl = gl;
    const view = pane.ownerDocument.defaultView;
    this.reduced = !!view?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.setup();
  }

  /** Posición pedida por el scroll de la página (en tarjetas, puede ser decimal). */
  setScroll(position: number): void {
    this.scrollGoal = position;
    this.wakeFn();
  }

  /** Pasa a la tarjeta anterior o siguiente (botones y teclado). */
  step(delta: number): void {
    const goal = this.goal();
    this.drag.vel = 0;
    this.drag.off += Math.round(goal) + delta - goal;
    this.wakeFn();
  }

  destroy(): void {
    this.disposed = true;
    for (const fn of this.destroyFns) fn();
    this.destroyFns = [];
  }

  private setup(): void {
    const { gl, pane, el, opts } = this;
    const items = opts.items;
    const n = items.length;
    const ratio = opts.ratio ?? 1.48;
    const curve = opts.curve ?? 1;
    const splitAmount = opts.split ?? 1;
    const parallax = opts.parallax ?? 1;
    const view = pane.ownerDocument.defaultView!;
    const doc = pane.ownerDocument;

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.warn('[ArcStrip] shader:', gl.getShaderInfoLog(s));
      }
      return s;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT);
    const fs = shader(gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    // Un plano finamente dividido, compartido por todas las tarjetas, para que se curve suave.
    const SX = 48;
    const SY = 6;
    const verts: number[] = [];
    for (let j = 0; j <= SY; j++)
      for (let i = 0; i <= SX; i++) verts.push(i / SX - 0.5, j / SY - 0.5);
    const idx: number[] = [];
    for (let j = 0; j < SY; j++)
      for (let i = 0; i < SX; i++) {
        const a = j * (SX + 1) + i;
        idx.push(a, a + 1, a + SX + 1, a + 1, a + SX + 2, a + SX + 1);
      }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    const u = (name: string) => gl.getUniformLocation(prog, name);
    const U = {
      view: u('uView'),
      center: u('uCenter'),
      size: u('uSize'),
      bend: u('uBend'),
      dist: u('uDist'),
      split: u('uSplit'),
      reveal: u('uReveal'),
      text: u('uText'),
      photo: u('uPhoto'),
      img: u('uImg'),
      radius: u('uRadius'),
      aspect: u('uPhotoAspect'),
      par: u('uPar'),
    };

    // Cada tarjeta tiene dos texturas: título y texto dibujados en un canvas, y la foto aparte,
    // para que la foto se mueva dentro del marco mientras todo se curva junto.
    const pictures = items.map((it) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = it.image;
      return img;
    });
    const textures = items.map(() => gl.createTexture()!);
    const photos = items.map(() => gl.createTexture()!);
    const upload = (i: number) => {
      const img = pictures[i];
      if (this.disposed || !img.complete || !img.naturalWidth) return;
      gl.bindTexture(gl.TEXTURE_2D, photos[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };

    let W = 0;
    let H = 0;
    let dpr = 1;
    let size = { w: 0, h: 0, img: 0, top: 0, name: 0, cap: 0, wrap: 0 };
    let gap = 0;

    const paint = (i: number) => {
      if (this.disposed) return;
      const it = items[i];
      const cw = Math.round(size.w * dpr);
      const ch = Math.round(size.h * dpr);
      if (!cw || !ch) return;
      const c = doc.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g = c.getContext('2d')!;
      const name = size.name * dpr;
      g.font = `800 ${name}px ${opts.titleFont}`;
      g.fillStyle = opts.accent;
      // Línea base alfabética con aire arriba: con 'top' se cortan las tildes de las mayúsculas (Ú, É).
      g.textBaseline = 'alphabetic';
      g.fillText(it.title.toUpperCase(), 0, name * 1.08, cw);
      g.textBaseline = 'top';
      const top = size.top * dpr;
      const ih = size.img * dpr;
      const fsz = size.cap * dpr;
      g.font = `400 ${fsz}px ${opts.captionFont}`;
      g.fillStyle = opts.ink;
      let line = '';
      let lines = 0;
      let y = top + ih + fsz * 1.1;
      const words = it.caption.split(' ');
      for (let w = 0; w < words.length; w++) {
        const test = line ? `${line} ${words[w]}` : words[w];
        if (g.measureText(test).width > size.wrap * dpr && line) {
          lines++;
          if (lines === CAPTION_LINES) {
            line += '…';
            break;
          }
          g.fillText(line, 0, y);
          line = words[w];
          y += fsz * 1.35;
        } else line = test;
      }
      if (line) g.fillText(line, 0, y);
      gl.bindTexture(gl.TEXTURE_2D, textures[i]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    };
    const paintAll = () => items.forEach((_, i) => paint(i));

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      dpr = Math.min(2, view.devicePixelRatio || 1);
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
      const phone = W < 640;
      // Una tablet vertical usa la tarjeta grande del celular, no la fila pequeña del portátil.
      const upright = !phone && W < 1024 && H > W;
      const capFactor = 1.1 + 1.35 * CAPTION_LINES;
      const w = phone
        ? Math.min(W * 0.8, 380)
        : upright
          ? Math.min(W * 0.64, 560)
          : Math.min(W * 0.34, 560, (H * 0.66) / (0.06 * 1.5 + 1 / ratio + 0.034 * capFactor));
      // Título, foto y hasta cuatro líneas de texto. La letra escala con la tarjeta, pero nunca
      // baja de un tamaño legible en pantallas pequeñas.
      const name = Math.max(w * 0.06, 20);
      const cap = Math.max(w * 0.034, 15);
      const wrap = w * 0.96;
      const top = name * 1.5;
      const img = w / ratio;
      size = { w, h: top + img + cap * capFactor, img, top, name, cap, wrap };
      gap = phone ? 14 : upright ? 18 : 24;
      paintAll();
    };

    let raf = 0;
    let then = performance.now();
    let started = false;
    let lastIndex = -1;
    const pos = { x: 0, v: 0 }; // dónde está la tira, en tarjetas, sobre un resorte suave
    const bend = { x: 0, v: 0 };
    const drag = this.drag;
    let born = Infinity;
    let running = false;
    let visible = false;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;

      if (!drag.down) {
        drag.off += drag.vel * dt;
        drag.vel *= Math.exp(-dt * 2.2);
      }
      const goal = this.goal();
      if (!started) {
        pos.x = goal;
        started = true;
      }
      const sub = Math.ceil(dt / 0.008);
      for (let q = 0; q < sub; q++) {
        const h = dt / sub;
        // Suave y casi críticamente amortiguado: la tira se desliza tras el scroll y llega sin rebote.
        pos.v += (34 * (goal - pos.x) - 2 * Math.sqrt(34) * 0.95 * pos.v) * h;
        pos.x += pos.v * h;
        // La curva sigue a la velocidad con su propio resorte: crece al moverse y se calma al parar.
        const target = this.reduced ? 0 : Math.min(1.4, Math.abs(pos.v) * 0.55) * curve;
        bend.v += (28 * (target - bend.x) - 2 * Math.sqrt(28) * 0.8 * bend.v) * h;
        bend.x += bend.v * h;
      }
      const spl = this.reduced ? 0 : clamp(pos.v * 0.0022, -0.008, 0.008) * splitAmount;

      const index = ((Math.round(pos.x) % n) + n) % n;
      if (index !== lastIndex) {
        lastIndex = index;
        opts.onIndex?.(index);
      }

      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(U.view, W, H);
      gl.uniform2f(U.size, size.w, size.h);
      gl.uniform1f(U.bend, bend.x);
      gl.uniform1f(U.dist, Math.max(900, W * 1.1));
      gl.uniform1f(U.split, spl);
      gl.uniform1i(U.text, 0);
      gl.uniform1i(U.photo, 1);
      gl.uniform4f(U.img, 0, size.top, size.w, size.img);
      gl.uniform1f(U.radius, 12);
      const cy = H * 0.09;
      const stepPx = size.w + gap;
      // Cada tarjeta se dibuja donde caiga su lugar en el bucle, tantas veces como quepa: así una
      // lista corta (tres datos) también llena la tira.
      const since = this.reduced ? 99 : (performance.now() - born) / 1000;
      const base = Math.floor(pos.x);
      const reach = Math.ceil((W / 2 + size.w) / stepPx) + 1;
      for (let k = base - reach; k <= base + reach; k++) {
        const i = ((k % n) + n) % n;
        const x = (k - pos.x) * stepPx;
        if (Math.abs(x) > W / 2 + size.w) continue;
        // Las tarjetas entran una tras otra, de izquierda a derecha, barriéndose hacia arriba.
        const t = clamp((since - 0.15 - ((x + W / 2) / W) * 0.45) / 1.1);
        const rv = 1 - (1 - t) ** 3;
        if (rv <= 0) continue;
        gl.uniform1f(U.reveal, rv);
        gl.uniform1f(U.par, this.reduced ? 0 : clamp(x / (W * 0.5), -1.4, 1.4) * parallax);
        const pic = pictures[i];
        gl.uniform1f(U.aspect, pic.naturalWidth ? pic.naturalWidth / pic.naturalHeight : ratio);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, photos[i]);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, textures[i]);
        gl.uniform2f(U.center, x, cy);
        gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }

      // Reposa cuando terminó la entrada y la tira y la curva se calmaron, o fuera de pantalla.
      const moving =
        (Number.isFinite(since) && since < 2) ||
        Math.abs(goal - pos.x) > 1e-4 ||
        Math.abs(pos.v) > 1e-3 ||
        bend.x > 1e-3 ||
        Math.abs(bend.v) > 1e-3 ||
        drag.down ||
        Math.abs(drag.vel) > 1e-3;
      if (visible && moving) raf = view.requestAnimationFrame(frame);
      else running = false;
    };

    const wake = () => {
      if (running || !visible || this.disposed) return;
      running = true;
      then = performance.now();
      raf = view.requestAnimationFrame(frame);
    };
    this.wakeFn = wake;

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        wake();
      },
      { rootMargin: '100px' },
    );
    io.observe(pane);

    layout();
    const loaders = pictures.map((img, i) => {
      const fn = () => {
        upload(i);
        wake();
      };
      img.addEventListener('load', fn);
      return fn;
    });
    // La entrada empieza cuando las fotos y las letras están listas, para que nada aparezca a medias.
    const fonts = doc.fonts;
    void Promise.all([
      fonts.load(`800 24px ${opts.titleFont}`).catch(() => undefined),
      fonts.load(`400 16px ${opts.captionFont}`).catch(() => undefined),
      ...pictures.map((img) => img.decode().catch(() => undefined)),
    ]).then(() => {
      if (this.disposed) return;
      paintAll();
      items.forEach((_, i) => upload(i));
      born = performance.now();
      opts.onReady?.();
      wake();
    });

    let timer = 0;
    const ro = new ResizeObserver(() => {
      view.clearTimeout(timer);
      timer = view.setTimeout(() => {
        layout();
        wake();
      }, 80);
    });
    ro.observe(pane);

    // Arrastrar o deslizar también mueve la tira, con un impulso que continúa y frena.
    const onDown = (e: PointerEvent) => {
      if (this.reduced || e.button !== 0) return;
      drag.down = true;
      drag.id = e.pointerId;
      drag.x = e.clientX;
      drag.t = performance.now();
      drag.v = 0;
      drag.vel = 0;
      drag.moved = 0;
      wake();
    };
    const onDrag = (e: PointerEvent) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      drag.moved += Math.abs(dx);
      if (drag.moved > 6 && !pane.hasPointerCapture(e.pointerId))
        pane.setPointerCapture(e.pointerId);
      const stepWidth = Math.max(1, size.w + gap);
      drag.off -= dx / stepWidth;
      const v = -dx / stepWidth / Math.max(0.008, (now - drag.t) / 1000);
      drag.v += (v - drag.v) * 0.35;
      drag.x = e.clientX;
      drag.t = now;
    };
    const onUp = (e: PointerEvent) => {
      if (!drag.down || e.pointerId !== drag.id) return;
      drag.down = false;
      drag.vel = clamp(drag.v, -6, 6);
      wake();
    };
    pane.addEventListener('pointerdown', onDown);
    pane.addEventListener('pointermove', onDrag);
    pane.addEventListener('pointerup', onUp);
    pane.addEventListener('pointercancel', onUp);

    this.destroyFns.push(() => {
      pictures.forEach((img, i) => img.removeEventListener('load', loaders[i]));
      view.cancelAnimationFrame(raf);
      io.disconnect();
      view.clearTimeout(timer);
      ro.disconnect();
      pane.removeEventListener('pointerdown', onDown);
      pane.removeEventListener('pointermove', onDrag);
      pane.removeEventListener('pointerup', onUp);
      pane.removeEventListener('pointercancel', onUp);
      textures.forEach((t) => gl.deleteTexture(t));
      photos.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(vbo);
      gl.deleteBuffer(ibo);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    });
  }
}
