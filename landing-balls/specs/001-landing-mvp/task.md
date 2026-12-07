# Tareas 001 — Landing MundBall (línea base)

- Spec: `specs/001-landing-mvp/spec.md` · Plan: `specs/001-landing-mvp/plan.md`
- Fecha: 2026-11-23
- Regla: **una tarea a la vez**, tests primero, `verify` en verde al terminar cada una. Al cerrar: se marca la casilla, se indica qué RF cubre y se para.
- Ejecución: `/ng-feature Implementa SOLO Tn de specs/001-landing-mvp/task.md (tests primero; al terminar marca Tn y párate)`
- Rama sugerida: `feat/001-landing-baseline` (no trabajar en `main`).

## Fase 0 — Spec

- [ ] **T1 · Completar RF-8 con el buscador de año y las ocasiones** · RF-8
  Actualizar `spec.md` con el buscador "el balón de su año" y la lista de ocasiones (plan §7). Aprovechar para resolver la revisión QA pendiente (10 puntos). Muestra el diff y espera aprobación. No toca código.
  Hecho cuando: la spec pasa a estado "aprobada" y la revisión QA no tiene puntos abiertos.

## Fase 1 — Brecha B-1 (honestidad comercial)

- [ ] **T2 · Corregir "precio especial" en la FAQ** · RF-2, RF-9
  Primero un test que falle si algún texto público (FAQ de la home, FAQ de regalos, `llms.txt`) contiene "precio especial" o "descuento". Después se ajusta la respuesta de la FAQ al precio sin descuento.
  Hecho cuando: el test pasa, la FAQ dice que la colección cuesta la suma de los 23 balones y `verify` está en verde.

## Fase 2 — Cobertura de tests de la línea base

- [ ] **T3 · Tests de precios y de la colección** · RF-2
  `collectionPrice` = 845.000 (caja de colección de madera) y 1.150.000 (acrílico); `LOWEST_PRICE` = 39.500; formato COP sin decimales.
  Hecho cuando: los tests pasan sin cambiar código de producción.

- [ ] **T4 · Tests del buscador del catálogo** · RF-1
  Varias palabras ("tango 1978", CL-2), búsqueda por campeón y por fabricante, contador ("Mostrando 8 de 23 balones", "1 balón").
  Hecho cuando: los tests pasan; si alguno falla por un defecto real, se reporta antes de tocar el código.

- [ ] **T5 · Tests de la ficha de compra** · RF-3, CL-4, CL-5
  Nuevo `ball-detail.spec.ts`: caja plástica por defecto, el precio cambia con la presentación, se omiten las filas del Mundial sin dato, URL inexistente → NotFound con status 404.
  Hecho cuando: los 4 casos pasan.

- [ ] **T6 · Tests de balón agotado** · RF-4, CL-10
  Con un balón de prueba marcado `soldOut`: la ficha muestra "Agotado por ahora", el botón dice "Preguntar cuándo vuelve el …", el `Product` sale `OutOfStock`, la tarjeta sigue en el catálogo y la ficha del dueño no muestra el estado.
  Hecho cuando: los 5 casos pasan sin modificar `balls.data.ts`.

- [ ] **T7 · Tests de los mensajes de WhatsApp restantes** · RF-5
  `forFullCollection` (precios de la colección en las dos presentaciones), `general()` y el texto accesible "abre una pestaña nueva" del FAB.
  Hecho cuando: los tests pasan.

- [ ] **T8 · Tests del formulario de pedido** · RF-6, CL-6, CL-7, CL-8, CL-9
  Nuevo `contact.spec.ts`: nombre y ciudad obligatorios, solo espacios = error, foco al primer campo con error, `maxlength` 60/60/500, doble envío en menos de 1,5 s abre una vez (con `window.open` simulado), enlace visible tras enviar y retirado al editar, "Hacer otro pedido" vacía y enfoca el nombre.
  Hecho cuando: los 7 casos pasan.

- [ ] **T9 · Tests de SEO de la ficha del dueño** · RF-7
  La ficha del dueño publica `robots: noindex, follow` y no tiene `<link rel="canonical">`.
  Hecho cuando: los tests pasan.

- [ ] **T10 · Tests de regalos y FAQ de la home** · RF-8, RF-9
  Regalos: 3 ideas con precio y enlace de WhatsApp propio, FAQ de regalo con "desde $845.000", enlace de ayuda. Home: la FAQ responde "no son oficiales", lista los 4 medios de pago y "sin precio a la vista".
  Hecho cuando: los tests pasan.

- [ ] **T11 · Tests de robots y de analítica** · RF-10, RF-11
  `robots.txt` permite los 6 bots de búsqueda de IA, bloquea los 6 de entrenamiento y excluye `/og/` y `/render/`. `Analytics.init()` no carga nada sin ID; un clic en un enlace `wa.me` llama a `track('whatsapp_click')` solo con `link_location` y `page_path`.
  Hecho cuando: los tests pasan.

- [ ] **T12 · Prueba manual de rutas en el SSR local** · RF-10, CL-4, CL-11
  Sobre `PORT=4310 node dist/landing-balls/server/server.mjs`: `/balon/brasil-2014-brazuca` → 301; `/detail/mundial-1942`, `/detail/abc`, `/balon/no-existe` y `/no-existe` → 404; el build informa 48 rutas prerenderizadas. Anotar los resultados en esta tarea.
  Hecho cuando: los 6 resultados coinciden con el plan §4.

## Fase 3 — Brecha B-2 (rendimiento, principio 6)

- [ ] **T13 · Diagnóstico de rendimiento por ruta** · RNF-1
  Lighthouse en la ficha, la ficha NFC y la home: las 3 auditorías que más restan, los elementos de `layout-shifts` de la home y el reparto de CPU por script. Resultado escrito en esta tarea. Sin cambios de código.
  Hecho cuando: cada ruta tiene sus causas confirmadas con datos y queda decidido si D-7 y D-8 del plan siguen valiendo (si no, primero se actualiza el plan).

- [ ] **T14 · Diferir el visor 3D en la ficha de compra** · RNF-1, RF-3
  Aplicar D-7 en `detail-hero`: la ilustración SVG es la imagen inicial y el 3D carga por interacción o al entrar en pantalla después del LCP. El HTML prerenderizado sigue mostrando la ilustración, la historia y el precio sin JavaScript.
  Hecho cuando: Lighthouse móvil de `/detail/mundial-2014` (mediana de 3) da Rendimiento ≥ 90 y la ficha se ve igual que antes una vez cargado el 3D.

- [ ] **T15 · Diferir el visor 3D en la ficha del dueño** · RNF-1, RF-7
  Mismo cambio que T14 en `owner-hero`.
  Hecho cuando: `/detail/mundial-2014/info` (mediana de 3) da Rendimiento ≥ 90.

- [ ] **T16 · Eliminar los saltos de diseño de la home** · RNF-1, RF-9
  Aplicar D-8 con los elementos encontrados en T13 (placeholders de `@defer` con alto reservado, fuentes, 3D de la caja de colección).
  Hecho cuando: CLS de la home < 0,1 y Rendimiento (mediana de 3) ≥ 90.

- [ ] **T17 · Reducir el JavaScript inicial de la home** (solo si T16 no llega a 90) · RNF-1
  Atacar los 549 KiB de JS sin usar que detectó T13, sin quitar contenido del HTML prerenderizado.
  Hecho cuando: Rendimiento de la home (mediana de 3) ≥ 90, o T16 ya lo logró y esta tarea se marca como no necesaria.

## Fase 4 — Cierre

- [ ] **T18 · `/verify release`** · RNF-1 a RNF-4
  Las 4 rutas de `.claude/ng-kit.json` en verde y 0 violaciones WCAG.
  Hecho cuando: el script termina con 0 y la tabla se pega en esta tarea.

- [ ] **T19 · Validación RF por RF y cierre de la spec** · todos
  Prompt 7 del flujo SDD: para cada RF (RF-1 a RF-11), qué test o prueba manual lo cubre y su resultado; luego, los criterios de finalización de la spec.
  Hecho cuando: el veredicto es "spec cumplida", la spec pasa a estado "implementada" y se propone el commit.
