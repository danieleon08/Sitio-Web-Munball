# Plan 001 — Landing MundBall (línea base)

- Spec: `specs/001-landing-mvp/spec.md` (borrador)
- Constitución: `docs/constitution.md` v1.0.1
- Fecha: 2026-11-23
- Tipo: retroactivo. Documenta la arquitectura que ya existe y define cómo cerrar las brechas B-1 y B-2 y la cobertura de tests que falta. No rediseña nada.

> Pendiente antes de aprobar la spec: la revisión QA de la spec (10 puntos) sigue abierta. Si sus respuestas cambian un RF, este plan se ajusta después de la spec (principio 2).

## 1. Estructura de módulos

| Capa | Ruta | Responsabilidad | RF |
|---|---|---|---|
| Datos del negocio | `core/config/site.config.ts` | Contacto, tienda, envíos, cambios, medios de pago, ID de analítica | RF-5, RF-9, RF-11 |
| | `core/config/presentations.ts` | **Única fuente de precios**: presentaciones, `collectionPrice()`, `LOWEST_PRICE` | RF-2 |
| | `core/data/balls.data.ts` | Catálogo de 23 balones y épocas | RF-1, RF-3 |
| Modelo | `core/models/ball.model.ts` | `Ball`, `WorldCupInfo`, `BallEra`, `BallArt` | todos |
| Servicios | `core/services/ball-catalog.ts` | Orden, búsqueda, filtro, rutas `ballPath`/`ownerPath`, vecinos | RF-1, RF-3, RF-7 |
| | `core/services/whatsapp.ts` | Construye **todos** los enlaces `wa.me` y sus mensajes | RF-5, RF-6 |
| | `core/services/analytics.ts` | Carga GA4 solo en el navegador y si hay ID; `track()` | RF-11 |
| SEO | `core/seo/seo.ts`, `page-meta.ts`, `schema.ts`, `site-files.ts` | Metadatos, canónica, `noindex`, JSON-LD, sitemap y `llms.txt` | RF-10 |
| Formato | `core/utils/format.ts`, `shared/pipes/cop.pipe.ts` | COP sin decimales | RF-2 |
| UI compartida | `shared/ui/*` | Tarjeta de balón, selector de presentación, 3D, FAB, iconos | RF-1, RF-3, RF-5 |
| Layout | `layout/header`, `layout/footer`, `app.ts` | Navegación, skip link y medición de clics en WhatsApp (`onDocumentClick`) | RF-5, RF-11 |
| Páginas | `features/home` (8 secciones), `ball-detail`, `ball-owner`, `gifts`, `not-found` | Presentación; sin lógica de negocio (principio 3) | RF-1–RF-9 |
| Internas | `features/og-card`, `features/ball-snapshot` | Imágenes OG y fotos del catálogo para los scripts `npm run og` y `npm run balls` | — |
| Servidor | `src/server.ts`, `app.routes.server.ts` | Express + SSR, `/sitemap.xml`, `/llms.txt`, modo de render por ruta | RF-10 |

## 2. Modelo de datos (ejemplo real, recortado)

```ts
// core/data/balls.data.ts
{
  slug: 'brasil-2014-brazuca',             // estable: lo usan /balon/:slug y las imágenes
  name: 'Brazuca',
  tagline: '…',
  era: 'tecnologica',                       // 'cuero' | 'clasica' | 'tecnologica'
  manufacturer: 'adidas',
  featured: true,
  soldOut: undefined,                       // true → RF-4
  worldCup: { edition: 20, year: 2014, host: 'Brasil', champion: 'Alemania',
              final: '…', finalVenue: '…', topScorer: '…', teams: 32 },
  story: ['…'], facts: ['…'], specs: [{ label: '…', value: '…' }],
  art: { motif: 'propeller', base: '#fff', colors: ['…'] },
}

// core/config/presentations.ts
PRESENTATIONS = [
  { id: 'plastico', name: 'Caja de plástico transparente', shortName: 'Caja plástica', price: 39_500, … },
  { id: 'acrilico', name: 'Caja de acrílico con soporte',  shortName: 'Caja de acrílico', price: 55_000, … },
]
COLLECTIONS = [ { id: 'madera', price: 805_000, … }, { id: 'acrilico', price: 1_150_000, … } ]
collectionPrice(c) = c.price   // valores fijos confirmados por el negocio, no una suma (RF-2)
```

Identificadores derivados (no se guardan):

| Valor | Regla | Ejemplo |
|---|---|---|
| `detailKey` | `mundial-${year}` | `mundial-2014` |
| `ballPath` | `/detail/${detailKey}` | `/detail/mundial-2014` |
| `ownerPath` | `${ballPath}/info` | `/detail/mundial-2014/info` |

## 3. Lógica no trivial (pseudocódigo)

**Búsqueda del catálogo (RF-1)**
```
normalize(t) = quitar tildes(NFD) → minúsculas → recortar
terms = normalize(query).split(espacios).sin vacíos
para cada balón (ordenados por año):
  si era ≠ 'todas' y balón.era ≠ era → descartar
  si terms vacío → incluir
  haystack = normalize(nombre + año + sede + campeón + fabricante)
  incluir si TODOS los terms están en haystack
visibles = (sin filtros y no expandido) ? primeros 8 : todos
```

**Ficha por URL (RF-3, RF-7, CL-4)**
```
match = /^mundial-(\d{4})$/ sobre :mundial
balón = match ? byYear(año) : undefined
si no hay balón → renderizar NotFound y, en el servidor, status = 404
```

**Mensaje del formulario (RF-6)**
```
líneas = ['¡Hola, MundBall!', `Soy ${nombre}, de ${ciudad}.`,
          balón ? `Me interesa el balón ${nombre} (${sede} ${año}).` : 'Quiero información sobre los balones de colección.']
si presentación → agregar `Presentación: ${nombre} (${precio COP}).`
si mensaje.trim() → agregar mensaje
enlace = https://wa.me/${teléfono}?text=${encodeURIComponent(líneas.join('\n'))}
```

**Envío del formulario (RF-6, CL-6, CL-7)**
```
submitted = true
si inválido → marcar todo como tocado; foco al primer inválido de [name, city, message]; salir
si ahora − últimoEnvío < 1500 ms → salir
abrir enlace en pestaña nueva (noopener); sentLink = enlace
al cambiar cualquier campo después → sentLink = null
```

**Medición (RF-11)**
```
clic en el documento → a[href^="https://wa.me/"] más cercano
lugar = data-area | id de la sección | etiqueta (header/footer) | 'otro'
track('whatsapp_click', { link_location: lugar, page_path: ruta })   // sin datos del formulario
Analytics.init(): solo en el navegador y si SITE.analytics.ga4Id no está vacío
```

## 4. Contrato con el exterior

**Rutas y modo de render** (`app.routes.ts` + `app.routes.server.ts`)

| Ruta | Render | Indexable | Estado | RF |
|---|---|---|---|---|
| `/` | Prerender | sí | 200 | RF-1, RF-9 |
| `/detail/:mundial` (23) | Prerender | sí | 200 · 404 si no existe | RF-3 |
| `/detail/:mundial/info` (23) | Prerender | **no** (`noindex, follow`, sin canónica) | 200 · 404 | RF-7 |
| `/regalos-para-hinchas` | Prerender | sí | 200 | RF-8 |
| `/balon/:slug` | Server | — | **301** → `/detail/mundial-AAAA` | RF-10 |
| `/og/:slug`, `/render/balon/:slug` | Client | no (robots `Disallow`) | — | — |
| `**` | Server | no | **404** | RF-10 |
| `/sitemap.xml`, `/llms.txt` | Express | — | 200, caché 1 h | RF-10 |

El build prerenderiza **48 rutas**: home, regalos, 23 fichas y 23 fichas del dueño.

**WhatsApp:** `https://wa.me/<SITE.contact.whatsapp>?text=<mensaje>`. Mensajes: `general()`, `forBall(ball, presentación?)`, `forFullCollection()`, `forOrder(order)` y `link(texto)` para la página de regalos.

**Analítica:** evento `whatsapp_click { link_location, page_path }`. Ningún otro parámetro.

**Robots:** se permiten OAI-SearchBot, ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot y Perplexity-User; se bloquean GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot y meta-externalagent; `/og/` y `/render/` en `Disallow`.

## 5. Decisiones técnicas

| # | Decisión | Por qué | Alternativa descartada |
|---|---|---|---|
| D-1 | Contenido estático en archivos TS versionados | Principios 1 y 5: sin backend, una fuente por dato, cambios revisables en git | CMS o API (más costo y otra superficie de fallo para 23 productos) |
| D-2 | Prerender de todas las páginas públicas; Server solo para redirección y 404 | HTML completo para Google e IA (RF-10) y TTFB mínimo | SPA (HTML vacío para bots) o SSR por petición (servidor más cargado sin ganancia) |
| D-3 | Pedido por enlace `wa.me` con mensaje armado | Principio 5: el sitio no guarda datos | Formulario a un backend o correo (guardaría datos personales) |
| D-4 | `WhatsApp` como único constructor de enlaces | Un solo lugar para el número y los textos | URLs escritas en cada componente |
| D-5 | Ficha del dueño separada, `noindex` y sin canónica | No compite con la ficha de compra (ADR 0002) y su URL es fija (NFC) | Parámetro `?nfc=1` en la misma ficha (más frágil para stickers impresos) |
| D-6 | **B-1:** se corrige el texto de la FAQ, no el precio | RF-2 fija "sin descuento" (respuesta 2 de la entrevista) | Agregar un descuento que el negocio no confirmó |
| D-7 | **B-2, ficha y ficha NFC:** el visor 3D se carga **por interacción o al entrar en pantalla después del LCP**, no `on idle`, y la ilustración SVG queda como imagen inicial | Hoy `@defer (on idle)` arranca three.js durante la carga: 19,7 s de TBT en móvil | Quitar el 3D (pierde valor de producto) o un modelo más liviano sin diferir (no ataca el bloqueo) |
| D-8 | **B-2, home:** primero se mide qué elementos causan el CLS (auditoría `layout-shifts`) y luego se reservan sus dimensiones (placeholders de `@defer` con alto fijo, fuentes con métricas de respaldo) | Corregir sin medir puede mover el problema; CLS 0,195 → objetivo < 0,1 | Quitar los `@defer` de la home (sube el JS inicial) |
| D-9 | Tests de la lógica de `core/` y de los componentes con comportamiento (formulario, ficha); el rendimiento y WCAG se miden con `/verify release` | Principio 4 (tests de lo que vende) y principio 6 | Tests e2e con navegador para todo (lentos para tareas de 20–30 min) |

## 6. Estrategia de tests

Runner: Vitest con `@angular/build:unit-test`, sobre `jsdom`. Se ejecuta con `npm test -- --watch=false`.

**Cobertura actual vs. faltante por RF**

| RF | Tests existentes | Falta |
|---|---|---|
| RF-1 | `ball-catalog.spec` (orden, época, tildes, combinación), `catalog.spec` (tanda de 8, filtro, vacío) | Búsqueda de varias palabras (CL-2), búsqueda por campeón y fabricante, texto del contador |
| RF-2 | `seo-content.spec` (ofertas COP), `whatsapp.spec` (precios en mensajes) | `collectionPrice` = 805.000 (madera) / 1.150.000 (acrílico); ningún texto promete "precio especial" (B-1) |
| RF-3 | `ball-catalog.spec` (`byDetailKey`) | `ball-detail.spec`: filas omitidas (CL-5), caja plástica por defecto, cambio de precio, 404 con status |
| RF-4 | — | Ficha agotada: etiqueta, texto del botón, schema `OutOfStock`; tarjeta sigue en el catálogo |
| RF-5 | `whatsapp.spec` (ficha, sin presentación) | `forFullCollection`, `general`, texto accesible del FAB |
| RF-6 | `whatsapp.spec` (`forOrder`) | `contact.spec`: obligatorios, solo espacios (CL-8), foco al primer error, doble envío (CL-6), enlace visible y retirado al editar, "Hacer otro pedido" |
| RF-7 | `ball-owner.spec` (contenido, sin precios, navegación, 404) | `noindex` y sin canónica |
| RF-8 | `gifts.spec` (buscador de año) | Ideas con precio y enlace propio; FAQ de regalo; enlace de ayuda |
| RF-9 | — | FAQ: respuesta "no son oficiales", medios de pago, "sin precio a la vista" |
| RF-10 | `seo-content.spec` (titles, descriptions, sitemap, llms.txt) | Política de `robots.txt`; 301 de `/balon/:slug` y 404 (prueba manual sobre el SSR local) |
| RF-11 | — | `Analytics`: no carga sin ID; `whatsapp_click` solo con `link_location` y `page_path` |

**Pruebas manuales sobre el SSR local** (`npm run build` + `PORT=4310 node dist/landing-balls/server/server.mjs`):
- `curl -I /balon/brasil-2014-brazuca` → 301 a `/detail/mundial-2014`.
- `/detail/mundial-1942`, `/detail/abc` y `/no-existe` → 404.
- El build informa "Prerendered 48 static routes".

**Calidad (principio 6):** `/verify release` al cerrar la spec. Línea base del 2026-11-23: rendimiento 59 / 43 / 50 / 90.

## 7. Observación para la spec
La página de regalos tiene un buscador **"el balón de su año"**: sugiere el primer Mundial desde el año de nacimiento y el de 8 años después, valida años entre 1900 y 2026, y no muestra error mientras se escriben menos de 4 cifras. Ya tiene tests en `gifts.spec`, pero **RF-8 no lo describe**, igual que la lista de ocasiones (Día del Padre, cumpleaños, Navidad, grados). Por el principio 2, hay que agregarlo a la spec antes de cerrarla (tarea T1).

## 8. Cobertura de RF por parte del plan

| RF | Módulos (§1) | Lógica (§3) | Contrato (§4) | Decisión (§5) | Tests (§6) |
|---|---|---|---|---|---|
| RF-1 | ball-catalog, catalog | Búsqueda | `/` | D-1 | ✔ |
| RF-2 | presentations, format | — | — | D-1, D-6 | ✔ |
| RF-3 | ball-detail, ball-catalog | Ficha por URL | `/detail/:mundial` | D-2, D-7 | ✔ |
| RF-4 | ball-detail, schema | — | — | — | ✔ |
| RF-5 | whatsapp, whatsapp-fab | — | WhatsApp | D-3, D-4 | ✔ |
| RF-6 | contact, whatsapp | Mensaje y envío | WhatsApp | D-3 | ✔ |
| RF-7 | ball-owner, seo | Ficha por URL | `/detail/:mundial/info` | D-5, D-7 | ✔ |
| RF-8 | gifts | — | `/regalos-para-hinchas` | — | ✔ |
| RF-9 | home/sections | — | `/#seccion` | D-6 | ✔ |
| RF-10 | seo, server | — | Rutas, robots, sitemap | D-2 | ✔ |
| RF-11 | analytics, app.ts | Medición | Evento | — | ✔ |
| RNF-1 | presentation-3d, home | — | — | D-7, D-8 | `/verify release` |
