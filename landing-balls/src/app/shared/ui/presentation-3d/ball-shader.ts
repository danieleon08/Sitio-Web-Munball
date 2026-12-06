/**
 * Shaders que "hornean" las texturas del balón en la GPU.
 *
 * Cada píxel de la textura equirectangular se convierte en una dirección sobre la esfera y se
 * evalúa el diseño: panel, costura, abombado, motivo y textos impresos. Se generan tres mapas:
 * - pasada 0: color (sRGB);
 * - pasada 1: abombado (r, para el desplazamiento) y rugosidad (g);
 * - pasada 2: mapa de normales en espacio tangente (relieve de costuras, gajos y grano).
 */

export const DECOR_CODES = {
  leather: 0,
  telstar: 1,
  tango: 2,
  azteca: 3,
  etrusco: 4,
  questra: 5,
  tricolore: 6,
  fevernova: 7,
  teamgeist: 8,
  jabulani: 9,
  brazuca: 10,
  telstar18: 11,
  alrihla: 12,
  trionda: 13,
  souvenir: 14,
} as const;

export const BAKE_VERTEX = /* glsl */ `
varying vec2 vUv;
uniform vec4 uTile;
void main() {
  vUv = uTile.xy + uv * uTile.zw;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const BAKE_FRAGMENT = /* glsl */ `
precision highp float;
precision highp int;

#define PI 3.141592653589793
#define TAU 6.283185307179586
#define AA 0.0022

varying vec2 vUv;

uniform int uPass;
uniform float uTexWidth;
uniform vec3 uBase;
uniform vec3 uSeam;
uniform vec3 uC[8];
uniform vec4 uFinish;   // rugosidad, abombado, ancho del abombado, profundidad de costura
uniform vec4 uFinish2;  // ancho de costura, grano, (sin uso), válvula (0/1)
uniform float uWear;    // desgaste del cuero (0 a 1)
uniform vec2 uLace;     // cordón: estilo (0 no, 1 escalera, 2 cruzado), cara (2 arriba, 4 frente)
uniform vec4 uStrips;   // gajos por cara, zigzag, dientes, curvatura
uniform float uTwist;
uniform vec4 uSeeds[NSEEDS];  // xyz: centro del panel; w: peso (radianes)
uniform vec4 uRefs[NSEEDS];   // xyz: tangente de referencia; w: simetría de la costura en S
uniform sampler2D uDecals;
uniform vec2 uDecalSize;
uniform vec4 uDecalC[NDECALS]; // xyz: centro; w: medio ancho angular (0 = sin texto)
uniform vec4 uDecalU[NDECALS]; // xyz: arriba; w: alto / ancho
uniform vec4 uDecalR[NDECALS]; // rectángulo en el atlas (uv)
#if NSTAMPS > 0
uniform sampler2D uStampTex;   // motivos (alfa premultiplicado), 2 × 2 celdas
uniform vec4 uStampC[NSTAMPS]; // xyz: centro; w: medio ancho angular
uniform vec4 uStampX[NSTAMPS]; // xyz: eje x del motivo; w: celda del atlas
#endif

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

float hash13(vec3 p3) {
  p3 = fract(p3 * 0.1031);
  p3 += dot(p3, p3.zyx + 31.32);
  return fract((p3.x + p3.y) * p3.z);
}

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float vnoise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash13(i);
  float b = hash13(i + vec3(1.0, 0.0, 0.0));
  float c = hash13(i + vec3(0.0, 1.0, 0.0));
  float d = hash13(i + vec3(1.0, 1.0, 0.0));
  float e = hash13(i + vec3(0.0, 0.0, 1.0));
  float f1 = hash13(i + vec3(1.0, 0.0, 1.0));
  float g = hash13(i + vec3(0.0, 1.0, 1.0));
  float h = hash13(i + vec3(1.0, 1.0, 1.0));
  return mix(mix(mix(a, b, f.x), mix(c, d, f.x), f.y), mix(mix(e, f1, f.x), mix(g, h, f.x), f.y), f.z);
}

float fbm(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * vnoise(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return sum;
}

float angleTo(vec3 a, vec3 b) {
  return acos(clamp(dot(a, b), -1.0, 1.0));
}

// Coordenadas polares alrededor del eje c: (distancia angular, azimut desde ref).
vec2 polar(vec3 p, vec3 c, vec3 ref) {
  vec3 t0 = normalize(ref - c * dot(ref, c));
  vec3 t1 = cross(c, t0);
  return vec2(angleTo(p, c), atan(dot(p, t1), dot(p, t0)));
}

// 1 dentro de una banda de medio ancho w centrada en 0.
float band(float x, float w) {
  return 1.0 - smoothstep(w - AA, w + AA, abs(x));
}

// ---------------------------------------------------------------------------
// Paneles
// ---------------------------------------------------------------------------

struct Panels {
  float id;
  float id2;
  float edge;   // distancia angular a la costura más cercana
  vec3 local;   // gajos: (coordenada a través, coordenada a lo largo, cara)
};

Panels stripPanels(vec3 p) {
  vec3 a = abs(p);
  float m;
  float s;
  float t;
  float face;
  // Caras vecinas alternan la dirección de los gajos (como un balón de voleibol).
  if (a.x >= a.y && a.x >= a.z) {
    m = a.x; s = p.z; t = p.y; face = p.x > 0.0 ? 0.0 : 1.0;
  } else if (a.y >= a.z) {
    m = a.y; s = p.x; t = p.z; face = p.y > 0.0 ? 2.0 : 3.0;
  } else {
    m = a.z; s = p.y; t = p.x; face = p.z > 0.0 ? 4.0 : 5.0;
  }
  float faceEdge = (m - max(abs(s), abs(t))) * 0.70710678;
  float gs = s / m;
  float gt = t / m;
  float n = uStrips.x;
  float k = 0.0;
  float best = 10.0;
  for (int j = 1; j < 8; j++) {
    if (float(j) >= n) break;
    float c = -1.0 + 2.0 * float(j) / n;
    float tri = abs(fract(gt * uStrips.z * 0.5 + float(j) * 0.5) - 0.5) * 4.0 - 1.0;
    float shift = uStrips.y * tri + uStrips.w * (1.0 - gt * gt) * sign(c);
    float slope = 2.0 * uStrips.y * uStrips.z + abs(2.0 * uStrips.w * gt);
    float cc = c + shift;
    if (gs > cc) k += 1.0;
    float d = abs(s - cc * m) / sqrt(1.0 + cc * cc) / sqrt(1.0 + slope * slope);
    best = min(best, d);
  }
  Panels r;
  r.id = face * 8.0 + k;
  r.id2 = 0.0;
  r.edge = min(faceEdge, best);
  r.local = vec3(gs, gt, face);
  return r;
}

Panels cellPanels(vec3 p) {
  float d1 = 1e3;
  float d2 = 1e3;
  int i1 = 0;
  int i2 = 0;
  for (int i = 0; i < NSEEDS; i++) {
    vec3 c = uSeeds[i].xyz;
    float d = angleTo(p, c);
    float dd = d - uSeeds[i].w;
    if (uTwist != 0.0) {
      vec3 t0 = uRefs[i].xyz;
      vec3 t1 = cross(c, t0);
      float az = atan(dot(p, t1), dot(p, t0));
      dd += uTwist * sin(uRefs[i].w * az) * smoothstep(0.05, 0.45, d);
    }
    if (dd < d1) {
      d2 = d1; i2 = i1; d1 = dd; i1 = i;
    } else if (dd < d2) {
      d2 = dd; i2 = i;
    }
  }
  Panels r;
  r.id = float(i1);
  r.id2 = float(i2);
  r.edge = (d2 - d1) * 0.5;
  r.local = vec3(0.0);
  return r;
}

// +Teamgeist: una hélice (reloj de arena) por cara del cubo, alargada a lo largo de uRefs[i];
// lo que no es hélice son las 8 turbinas. edge = distancia al borde de la hélice más cercana.
#define PROP_LOBE 0.66
#define PROP_RADIUS 0.38
#define PROP_WAIST 0.2
#define PROP_SMOOTH 0.3

Panels propellerPanels(vec3 p) {
  float s1 = 1e3;
  int i1 = 0;
  for (int i = 0; i < 6; i++) {
    vec3 n = uSeeds[i].xyz;
    float c = dot(p, n);
    if (c < 0.02) continue;
    vec3 a = uRefs[i].xyz;
    vec3 t = p - n * c;
    float tl = max(length(t), 1e-6);
    vec2 q = vec2(dot(t, a), dot(t, cross(n, a))) * (acos(clamp(c, -1.0, 1.0)) / tl);
    float lobe = length(vec2(abs(q.x) - PROP_LOBE, q.y)) - PROP_RADIUS;
    vec2 bd = abs(q) - vec2(PROP_LOBE, PROP_WAIST);
    float bar = length(max(bd, 0.0)) + min(max(bd.x, bd.y), 0.0);
    float k = clamp(0.5 + 0.5 * (bar - lobe) / PROP_SMOOTH, 0.0, 1.0);
    float sd = mix(bar, lobe, k) - PROP_SMOOTH * k * (1.0 - k);
    if (sd < s1) { s1 = sd; i1 = i; }
  }
  Panels r;
  if (s1 < 0.0) {
    r.id = float(i1);
  } else {
    r.id = 6.0 + (p.x > 0.0 ? 1.0 : 0.0) + (p.y > 0.0 ? 2.0 : 0.0) + (p.z > 0.0 ? 4.0 : 0.0);
  }
  r.id2 = float(i1);
  r.edge = abs(s1);
  r.local = vec3(0.0);
  return r;
}

// ---------------------------------------------------------------------------
// Superficie
// ---------------------------------------------------------------------------

struct Surf {
  vec3 col;
  float h;       // relieve total, en fracciones del radio
  float pillow;  // solo el abombado (para desplazar la geometría)
  float rough;
};

// Tríadas del Tango: anillos alrededor de los 12 pentágonos, solo en los hexágonos.
// (Sus herederos, 1986–1998, se dibujan como motivos estampados.)
void tangoFamily(vec3 p, int id, inout vec3 col) {
  if (id < 12) return;
  float best = 10.0;
  vec3 P5 = uSeeds[0].xyz;
  for (int k = 0; k < 12; k++) {
    float d = angleTo(p, uSeeds[k].xyz);
    if (d < best) { best = d; P5 = uSeeds[k].xyz; }
  }
  vec3 H = uSeeds[id].xyz;
  vec2 pol = polar(p, P5, H);
  float r = pol.x;
  float az = pol.y;
  float t = clamp(abs(az) / 0.6283, 0.0, 1.0);
  float Rc = 0.46;
  // Media luna gruesa al centro y en punta hacia las costuras entre hexágonos.
  float hw = 0.082 * (1.0 - 0.72 * t * t);
  float blade = band(r - Rc, hw);

  col = mix(col, uC[0], blade);
}

Surf shade(vec3 p) {
#if defined(LAYOUT_STRIPS)
  Panels P = stripPanels(p);
#elif defined(LAYOUT_PROPELLERS)
  Panels P = propellerPanels(p);
#else
  Panels P = cellPanels(p);
#endif
  int id = int(P.id + 0.5);
  int id2 = int(P.id2 + 0.5);
  float e = P.edge;
  vec3 col = uBase;
  float rough = uFinish.x;
  float h = 0.0;

#if DECOR == 0
  // Cuero: cada gajo con su tono, nubes de color, grano y bordes gastados.
  float tone = hash11(P.id * 7.31 + 3.7) - 0.5;
  col *= 1.0 + tone * 0.12;
  float cloud = fbm(p * 6.0);
  float grain = vnoise(p * 170.0);
  float pores = vnoise(p * 420.0);
  col *= 0.88 + 0.2 * cloud + 0.06 * (grain - 0.5);
  rough += (grain - 0.5) * 0.12;
  h += (grain - 0.5) * uFinish2.y + (pores - 0.5) * uFinish2.y * 0.5;
  col = mix(col, uSeam, (1.0 - smoothstep(0.0, uFinish2.x * 3.2, e)) * 0.4);
  // Pátina: centros de gajo más claros, bordes y manchas más oscuros, roces claros.
  float center = smoothstep(0.0, 0.3, e);
  col *= mix(1.0 - uWear * 0.34, 1.0 + uWear * 0.16, center);
  float blot = fbm(p * 3.1 + 7.0);
  col *= 1.0 - uWear * 0.3 * smoothstep(0.42, 0.72, blot);
  float scuff = fbm(p * 22.0 + 3.0);
  col = mix(col, col * 1.22, uWear * 0.35 * smoothstep(0.55, 0.8, scuff));
  col *= 1.0 - uWear * 0.18 * smoothstep(0.5, 0.85, vnoise(p * 95.0));
  rough += uWear * 0.1;
#elif DECOR == 1
  // Telstar: 12 pentágonos negros y 20 hexágonos blancos.
  if (id < 12) col = uC[0];
  h += (vnoise(p * 300.0) - 0.5) * uFinish2.y;
#elif DECOR == 2
  tangoFamily(p, id, col);
  h += (vnoise(p * 300.0) - 0.5) * uFinish2.y;
#elif DECOR >= 3 && DECOR <= 6
  // Herederos del Tango: las tríadas vienen de los motivos estampados.
  h += (vnoise(p * 300.0) - 0.5) * uFinish2.y;
#elif DECOR == 7 || DECOR == 9 || DECOR == 11
  // Fevernova, Jabulani y Telstar 18: el dibujo viene de los motivos estampados.
  h += (vnoise(p * 300.0) - 0.5) * uFinish2.y;
#elif DECOR == 8
  // +Teamgeist: borde negro por dentro de cada hélice, con un filete dorado junto a la costura.
  if (id < 6) {
    col = mix(col, uC[1], band(e - 0.0095, 0.0042));
    col = mix(col, uC[0], smoothstep(0.0135 - AA, 0.0135 + AA, e) * (1.0 - smoothstep(0.125 - AA, 0.125 + AA, e)));
  }
#elif DECOR == 10
  // Brazuca: a cada lado de la costura en hélice, banda azul marino moteada, franja del color
  // del panel y un filete más claro; las franjas se afinan hacia las puntas de los brazos.
  int pc = id / 2;
  vec3 tint = uC[pc];
  vec3 light = uC[pc + 3];
  vec2 pol = polar(p, uSeeds[id].xyz, uRefs[id].xyz);
  float wm = 0.5 + 0.5 * sin(4.0 * pol.y + 0.9);
  float navyW = 0.022 + 0.085 * wm;
  float mainW = navyW + 0.018 + 0.08 * wm;
  float lightW = mainW + 0.006 + 0.02 * wm;
  float speck = step(0.965, hash13(floor(p * 520.0)));
  vec3 navy = mix(uC[6], vec3(0.85), speck * 0.7);
  col = mix(col, light, 1.0 - smoothstep(lightW - AA, lightW + AA, e));
  col = mix(col, tint, 1.0 - smoothstep(mainW - AA, mainW + AA, e));
  col = mix(col, navy, 1.0 - smoothstep(navyW - AA, navyW + AA, e));
  col = mix(col, light, band(e - (navyW + mainW) * 0.5 - 0.004, 0.0025) * step(0.35, wm));
#elif DECOR == 12
  // Al Rihla: triángulos blancos; en los paneles largos, filas de trazos paralelas a los lados de
  // los triángulos, de rojo a amarillo junto al lado y a azul hacia fuera y hacia las esquinas.
  if (id >= 8) {
    float bestT = 10.0;
    int ti = 0;
    for (int k = 0; k < 8; k++) {
      float d = angleTo(p, uSeeds[k].xyz) - uSeeds[k].w;
      if (d < bestT) { bestT = d; ti = k; }
    }
    vec3 E = uSeeds[id].xyz;
    float et = (bestT - (angleTo(p, E) - uSeeds[id].w)) * 0.5;
    vec2 pol = polar(p, uSeeds[ti].xyz, E);
    float s = clamp(abs(pol.y) / (PI / 3.0), 0.0, 1.0);
    float row = et / 0.023;
    float n = floor(row);
    float fr = fract(row);
    float line = smoothstep(0.12, 0.22, fr) * (1.0 - smoothstep(0.72, 0.82, fr));
    float along = pol.y * sin(pol.x) / 0.03 + hash11(n * 3.1 + float(id) * 1.7) * 9.0;
    float di = floor(along);
    float dash = smoothstep(0.0, 0.08, fract(along)) * (1.0 - smoothstep(0.5 + 0.35 * hash11(di * 1.3 + n), 0.58 + 0.35 * hash11(di * 1.3 + n), fract(along)));
    float feather = 1.0 - smoothstep(0.55, 1.0, s);
    float density = (1.0 - smoothstep(0.04, 0.12 + 0.2 * feather, et)) * (0.35 + 0.65 * feather);
    float alive = step(hash11(di * 1.71 + n * 13.1 + float(id) * 5.3), density);
    int wi = int(min(floor(n * 0.7 + hash11(di + n) * 1.5), 7.0));
    vec3 warm = wi < 2 ? uC[0] : (wi < 3 ? uC[1] : (wi < 5 ? uC[2] : (wi < 6 ? uC[3] : (wi < 7 ? uC[4] : uC[5]))));
    vec3 cool = mix(uC[4], uC[5], hash11(n + 0.5));
    vec3 c = mix(warm, cool, smoothstep(0.5, 0.82, s));
    col = mix(col, c, line * dash * alive);
    // Lomo azul junto al lado del triángulo, más ancho hacia las esquinas.
    vec3 spine = mix(mix(uC[0], uC[1], smoothstep(0.004, 0.016, et)), mix(uC[5], uC[4], smoothstep(0.004, 0.02, et)), smoothstep(0.45, 0.75, s));
    col = mix(col, spine, 1.0 - smoothstep(0.012 + 0.02 * s - AA, 0.012 + 0.02 * s + AA, et));
  }
  col = mix(col, uC[6], band(e, 0.0022));
#elif DECOR == 13
  // Trionda: en cada panel, una ola ancha del color de un país anfitrión a lo largo de la
  // costura (con filete blanco y dorado) que se ensancha en las puntas en un campo de estrellas.
  // Rojo, verde y azul en tres paneles; el cuarto, verde otra vez (en la foto se ven los tres).
  int pc = id < 3 ? id : 1;
  vec3 tint = uC[pc];
  vec3 light = uC[pc + 3];
  vec2 pol = polar(p, uSeeds[id].xyz, uRefs[id].xyz);
  float arm = 0.5 + 0.5 * sin(3.0 * pol.y + 1.2);
  float wave = 0.09 + 0.025 * sin(pol.y * 7.0) + 0.36 * pow(arm, 2.0);
  float inside = 1.0 - smoothstep(wave - AA, wave + AA, e);
  vec3 field = mix(tint, light, smoothstep(0.02, wave, e) * 0.55);
  // Estrellas de cinco puntas más claras dentro del campo.
  vec2 g = vec2(pol.y * sin(pol.x), pol.x) / 0.1;
  vec2 gi = floor(g);
  vec2 gf = fract(g) - 0.5;
  float hs = hash13(vec3(gi, float(id)));
  float ang = atan(gf.y, gf.x) + hs * 6.0;
  float star = 0.2 + 0.1 * cos(5.0 * ang);
  field = mix(field, light, (1.0 - smoothstep(star - 0.03, star + 0.03, length(gf) * (1.1 + 0.6 * hs))) * step(0.45, hs) * step(0.05, e) * 0.9);
  col = mix(col, field, inside);
  col = mix(col, uC[7], band(e - wave - 0.012, 0.004));
  col = mix(col, vec3(1.0), band(e - 0.024, 0.0035) * inside);
  // Relieve de olas en el blanco.
  col *= 1.0 - 0.035 * (1.0 - inside) * smoothstep(0.6, 1.0, sin(e * 90.0 + pol.y * 2.0));
#elif DECOR == 14
  // Balón de recuerdo tricolor: casquete amarillo, franja azul y base roja, panel por panel
  // (el color lo decide la altura del centro de cada panel, como en un balón cosido).
  float sy = uSeeds[id].y;
  col = sy > 0.3 ? uC[0] : (sy > -0.36 ? uC[1] : uC[2]);
  h += (vnoise(p * 300.0) - 0.5) * uFinish2.y;
#endif

#if NSTAMPS > 0
  // Motivos estampados (proyección azimutal equidistante alrededor de cada centro).
  for (int k = 0; k < NSTAMPS; k++) {
    vec4 C = uStampC[k];
    float d = angleTo(p, C.xyz);
    if (d > C.w * 1.415) continue;
    vec3 X = uStampX[k].xyz;
    vec3 Y = cross(C.xyz, X);
    vec3 t = p - C.xyz * dot(p, C.xyz);
    float tl = length(t);
    vec2 g = tl > 1e-6 ? vec2(dot(t, X), dot(t, Y)) * (d / (tl * C.w)) : vec2(0.0);
    if (abs(g.x) > 1.0 || abs(g.y) > 1.0) continue;
    float cell = uStampX[k].w;
    vec2 origin = vec2(mod(cell, 2.0), floor(cell / 2.0)) * 0.5;
    float lod = max(0.0, log2((512.0 / C.w) / (uTexWidth / TAU)));
    vec4 ink = textureLod(uStampTex, origin + (g * 0.5 + 0.5) * 0.5, lod);
    col = col * (1.0 - ink.a) + ink.rgb;
  }
#endif

  // Textos impresos (proyección gnomónica sobre el punto central de cada uno).
  for (int k = 0; k < NDECALS; k++) {
    vec4 C = uDecalC[k];
    if (C.w <= 0.0) continue;
    float cd = dot(p, C.xyz);
    if (cd < 0.25) continue;
    vec3 q = p / cd - C.xyz;
    vec3 up = uDecalU[k].xyz;
    vec3 right = normalize(cross(up, C.xyz));
    float hx = tan(C.w);
    vec2 l = vec2(dot(q, right) / hx, dot(q, up) / (hx * uDecalU[k].w));
    if (abs(l.x) > 1.0 || abs(l.y) > 1.0) continue;
    vec4 R = uDecalR[k];
    float src = R.z * uDecalSize.x;
    float dst = 2.0 * C.w * uTexWidth / TAU;
    float lod = max(0.0, log2(src / max(dst, 1.0)));
    vec4 ink = textureLod(uDecals, R.xy + (l * 0.5 + 0.5) * R.zw, lod);
    col = mix(col, ink.rgb, ink.a);
    rough = mix(rough, rough * 0.7, ink.a);
    h += ink.a * 0.0005;
  }

  // Costuras y abombado de cada panel.
  float gw = uFinish2.x;
  float groove = 1.0 - smoothstep(gw * 0.3, gw, e);
  float pillow = uFinish.y * (1.0 - pow(1.0 - clamp(e / uFinish.z, 0.0, 1.0), 2.0));
  h += pillow - uFinish.w * groove;
  col = mix(col, uSeam, groove * 0.55) * (1.0 - 0.3 * groove);
  rough = mix(rough, 0.85, groove * 0.7);

#ifdef LAYOUT_STRIPS
  // Cordón de cuero sobre la costura central de una cara (arriba o al frente).
  if (uLace.x > 0.5 && P.local.z == uLace.y) {
    float along = P.local.y;
    float across = P.local.x;
    float inside = 1.0 - smoothstep(0.38, 0.42, abs(along));
    float slit = inside * (1.0 - smoothstep(0.018, 0.028, abs(across)));
    col = mix(col, uSeam * 0.3, slit);
    h -= slit * 0.008;
    float lace;
    float w;
    if (uLace.x < 1.5) {
      // Escalera: barras cortas perpendiculares a la abertura.
      w = 0.1;
      float b = abs(fract(along * 11.0) - 0.5);
      lace = (1.0 - smoothstep(0.2, 0.26, b));
    } else {
      // Cruzado: tiras diagonales que se cruzan en X.
      w = 0.095;
      float b1 = abs(fract(along * 7.0 + across * 4.0) - 0.5);
      float b2 = abs(fract(along * 7.0 - across * 4.0) - 0.5);
      lace = max(1.0 - smoothstep(0.17, 0.24, b1), 1.0 - smoothstep(0.17, 0.24, b2));
    }
    float inLace = inside * (1.0 - smoothstep(w - 0.007, w, abs(across)));
    lace *= inLace;
    col = mix(col, uC[0] * (0.82 + 0.3 * vnoise(p * 320.0)), lace);
    h += lace * 0.008 * (1.0 - abs(across) / w);
    rough = mix(rough, 0.8, lace);
  }
  // Válvula (Duplo T, el primer balón sin cordón).
  if (uFinish2.w > 0.5 && P.local.z == 2.0) {
    float vd = length(P.local.xy - vec2(0.5, 0.0));
    float ring = band(vd - 0.026, 0.006);
    float hole = 1.0 - smoothstep(0.008, 0.011, vd);
    col = mix(col, uSeam, ring * 0.8);
    col = mix(col, vec3(0.03), hole);
    h += ring * 0.002 - hole * 0.004;
  }
#endif

  Surf s;
  s.col = col;
  s.h = h;
  s.pillow = pillow;
  s.rough = clamp(rough, 0.04, 1.0);
  return s;
}

vec3 dirFromUv(vec2 uv) {
  float phi = uv.x * TAU;
  float theta = (1.0 - uv.y) * PI;
  return vec3(-cos(phi) * sin(theta), cos(theta), sin(phi) * sin(theta));
}

void main() {
  vec2 uv = vUv;
  vec3 p = dirFromUv(uv);
  if (uPass == 0) {
    gl_FragColor = vec4(shade(p).col, 1.0);
  } else if (uPass == 1) {
    Surf s = shade(p);
    gl_FragColor = vec4(s.pillow / max(uFinish.y, 1e-5), s.rough, 0.0, 1.0);
  } else {
    // Normal en espacio tangente: T = dirección de u creciente, B = de v creciente (norte).
    float phi = uv.x * TAU;
    float theta = (1.0 - uv.y) * PI;
    vec3 T = vec3(sin(phi), 0.0, cos(phi));
    vec3 B = vec3(cos(phi) * cos(theta), sin(theta), -sin(phi) * cos(theta));
    float eps = 0.7 * PI / (uTexWidth * 0.5);
    float h0 = shade(p).h;
    float hT = shade(normalize(p + T * eps)).h;
    float hB = shade(normalize(p + B * eps)).h;
    vec3 n = normalize(vec3(-(hT - h0) / eps, -(hB - h0) / eps, 1.0));
    gl_FragColor = vec4(n * 0.5 + 0.5, 1.0);
  }
}
`;
