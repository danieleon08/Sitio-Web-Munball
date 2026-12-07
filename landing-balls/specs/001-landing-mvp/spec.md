# Spec 001 — Landing MundBall (línea base)

- Estado: borrador (pendiente de aprobación)
- Tipo: retroactiva. Describe lo que el sitio hace hoy y marca las brechas contra la constitución.
- Fecha: 2026-11-23
- Constitución: `docs/constitution.md` v1.0.1

## 1. Contexto y objetivo
MundBall vende réplicas en miniatura de los balones de los 23 Mundiales (1930–2026), cada una con su historia y una caja de colección. El sitio no vende en línea: su trabajo es que el visitante **elija un balón y abra una conversación por WhatsApp** con el pedido ya escrito. La landing ya existe y se construyó antes de adoptar SDD. Esta spec la convierte en la línea base contra la cual se comparará cualquier cambio futuro.

## 2. Usuarios
| Usuario | Qué quiere lograr |
|---|---|
| Hincha o coleccionista en Colombia | Encontrar el balón de un Mundial concreto, conocer su historia y pedirlo. |
| Persona que busca un regalo | Elegir un balón con sentido para otra persona y saber cuánto cuesta y cuándo llega. |
| Dueño de una caja de acrílico | Escanear el sticker NFC de su caja y ver la historia de su balón. |
| Buscadores e IA (Google, ChatGPT, Perplexity) | Entender qué se vende, a qué precio y dónde, para mostrarlo en resultados y respuestas. |

## 3. Historias de usuario
- **HU-1.** Como hincha, quiero buscar un balón por año, país, nombre o campeón para llegar rápido al que recuerdo.
- **HU-2.** Como comprador, quiero ver el precio de cada presentación y pedir por WhatsApp sin escribir el mensaje desde cero.
- **HU-3.** Como comprador sin un balón definido, quiero dejar mis datos en un formulario y que el pedido llegue completo a WhatsApp.
- **HU-4.** Como persona que regala, quiero ideas de regalo y ayuda para elegir.
- **HU-5.** Como dueño de una caja, quiero ver la historia de mi balón sin que me vendan nada.
- **HU-6.** Como negocio, quiero aparecer en Google y en respuestas de IA y medir cuántas conversaciones de WhatsApp genera el sitio.

## 4. Requisitos funcionales

### RF-1 — Catálogo
El catálogo muestra los 23 balones ordenados del primer al último Mundial.
- El sistema deberá mostrar cada balón con su nombre, año, sede, imagen y el precio "desde" de la presentación más barata.
- Mientras no haya filtros activos, el sistema deberá mostrar los primeros 8 balones y un botón "Ver todos" con el número de balones ocultos.
- Cuando el visitante elija una época (cuero, clásica, tecnológica o todas), el sistema deberá mostrar solo los balones de esa época.
- Cuando el visitante escriba en el buscador, el sistema deberá mostrar los balones cuyo nombre, año, sede, campeón o fabricante contengan **todas** las palabras escritas, sin distinguir mayúsculas ni tildes.
- Mientras haya un filtro o una búsqueda activa, el sistema deberá mostrar todos los resultados, sin el límite de 8.
- El sistema deberá indicar cuántos balones se muestran ("Mostrando 8 de 23 balones", "1 balón", "23 balones").
- Si ningún balón coincide, entonces el sistema deberá decir que ninguno coincide con lo escrito, sugerir ejemplos de búsqueda y ofrecer "Ver toda la colección", que limpia los filtros.

### RF-2 — Precios y presentaciones
- El sistema deberá ofrecer cada balón en dos presentaciones con el mismo precio para todos los balones: **caja de plástico transparente a $39.500** y **caja de acrílico con soporte a $55.000** (COP).
- El sistema deberá mostrar el precio de la colección completa con los valores fijos confirmados por el negocio: **$805.000** en caja de colección de madera y **$1.150.000** en cajas de acrílico (se editan en `COLLECTIONS`, no se calculan como suma).
- El sistema deberá mostrar todos los precios en pesos colombianos con separador de miles y sin decimales.
- Si en algún texto del sitio aparece un precio o un descuento distinto de los de este RF, entonces el texto es un defecto (ver B-1).

### RF-3 — Ficha de compra de un balón
Cada balón tiene una ficha en `/detail/mundial-AAAA` (p. ej. `/detail/mundial-2014`).
- El sistema deberá mostrar la historia del balón, sus datos curiosos, la ficha técnica del original y los datos de su Mundial (sede, campeón, final, estadio de la final, goleador y número de selecciones).
- Si un dato del Mundial no está cargado, entonces el sistema deberá omitir esa fila; nunca la muestra vacía ni inventada.
- El sistema deberá preseleccionar la caja plástica.
- Cuando el visitante cambie de presentación, el sistema deberá actualizar el precio y el texto del botón de pedido.
- El sistema deberá ofrecer navegación al balón anterior y al siguiente en la línea de tiempo.
- Si la URL no corresponde a un Mundial del catálogo (p. ej. `/detail/mundial-1942` o `/detail/abc`), entonces el sistema deberá mostrar la página 404 y responder con estado HTTP 404.

### RF-4 — Balón agotado
- Donde un balón esté marcado como agotado, el sistema deberá mostrar "Agotado por ahora" junto al precio en su ficha.
- Donde un balón esté marcado como agotado, el botón de pedido deberá decir "Preguntar cuándo vuelve el <nombre>" y seguir abriendo WhatsApp.
- Donde un balón esté marcado como agotado, el sistema deberá informarlo a los buscadores como "sin stock".
- El sistema no deberá ocultar del catálogo un balón agotado.

### RF-5 — Pedido por WhatsApp
- Cuando el visitante pulse "Lo quiero" en una tarjeta del catálogo, el sistema deberá abrir WhatsApp en una pestaña nueva con un mensaje que nombre el balón, su sede y su año, y pregunte por las dos presentaciones con sus precios.
- Cuando el visitante pida desde la ficha, el sistema deberá abrir WhatsApp con un mensaje que nombre el balón, la presentación elegida y su precio, y pregunte si está disponible.
- Cuando el visitante pida la colección completa, el sistema deberá abrir WhatsApp con un mensaje que incluya el precio de la colección en las dos presentaciones.
- El sistema deberá mostrar en todas las páginas públicas un botón flotante "Escríbenos" que abra WhatsApp con un saludo general.
- Todos los enlaces de WhatsApp deberán indicar a los lectores de pantalla que abren una pestaña nueva.

### RF-6 — Formulario de pedido
- El sistema deberá pedir nombre y ciudad (obligatorios, máximo 60 caracteres cada uno), balón y presentación (opcionales) y un mensaje (opcional, máximo 500 caracteres). Los campos no deberán admitir más caracteres que su máximo.
- Si el nombre o la ciudad están vacíos o solo tienen espacios, entonces el sistema no deberá enviar, deberá mostrar el error junto al campo y llevar el foco al primer campo con error.
- Cuando el formulario sea válido y se envíe, el sistema deberá abrir WhatsApp con un mensaje que incluya nombre, ciudad, balón (o "información sobre los balones" si no eligió uno), presentación con su precio (si la eligió) y su mensaje.
- Si el visitante pulsa enviar dos veces en menos de 1,5 segundos, entonces el sistema deberá abrir WhatsApp una sola vez.
- Cuando se haya enviado, el sistema deberá mostrar el enlace generado, por si el navegador bloqueó la pestaña nueva.
- Si el visitante edita el formulario después de enviar, entonces el sistema deberá retirar el enlace anterior.
- Cuando el visitante elija "Hacer otro pedido", el sistema deberá vaciar el formulario y llevar el foco al campo de nombre.

### RF-7 — Ficha del dueño (sticker NFC)
Cada balón tiene una ficha del dueño en `/detail/mundial-AAAA/info`, a la que lleva el sticker NFC de la caja de acrílico.
- El sistema deberá mostrar la misma historia, datos curiosos, ficha técnica y datos del Mundial que la ficha de compra.
- El sistema no deberá mostrar precios, selector de presentación ni botones de pedido en esta ficha. Solo aparece el botón flotante general "Escríbenos" (RF-5).
- Cuando el dueño navegue al balón anterior o siguiente, el sistema deberá mantenerlo dentro de las fichas del dueño.
- El sistema deberá marcar esta ficha como no indexable y sin URL canónica propia, porque su contenido ya está en la ficha de compra.
- Las URLs de esta ficha no deberán cambiar nunca, porque están impresas en stickers físicos.

### RF-8 — Página de regalos
En `/regalos-para-hinchas`.
- El sistema deberá mostrar ideas de regalo con su precio y un enlace de WhatsApp con un mensaje propio de cada idea.
- El sistema deberá mostrar preguntas frecuentes de regalo: qué balón elegir, en qué caja viene, cuánto tarda y si se puede regalar la colección completa desde $805.000.
- El sistema deberá ofrecer un enlace de WhatsApp para pedir ayuda al elegir y mencionar la recogida en el punto físico de Bogotá.

### RF-9 — Contenido de la home y preguntas frecuentes
- La home deberá presentar, en este orden: portada, presentación de la caja de colección, catálogo, cómo comprar, franja de regalo, quiénes somos, preguntas frecuentes y contacto con formulario.
- Las preguntas frecuentes deberán responder sobre tamaño, presentaciones y precios, si son oficiales, envíos, medios de pago, compra de varios balones o de la colección, y regalo.
- Ante la pregunta "¿Son balones oficiales?", el sistema deberá responder que son réplicas de colección y que **no** son productos oficiales de la FIFA ni de los fabricantes originales.
- El sistema deberá listar como medios de pago: transferencia bancaria, Nequi, Daviplata y tarjeta con link de pago (confirmados el 2026-11-23).
- Ante la pregunta de regalo, el sistema deberá informar que, si se avisa por WhatsApp, el envío va **sin precio a la vista** (confirmado el 2026-11-23).
- El sistema deberá mostrar la dirección del punto físico con un enlace a Google Maps.
- Cuando el visitante llegue desde otra página a una sección de la home (p. ej. `/#contacto`), el sistema deberá llevarlo a esa sección.

### RF-10 — Visibilidad en buscadores e IA
- El sistema deberá entregar el HTML completo, ya renderizado, de la home, la página de regalos, las 23 fichas de compra y las 23 fichas del dueño, sin depender de que el visitante ejecute JavaScript.
- El sistema deberá dar a cada página pública su título, descripción, imagen para compartir en redes y URL canónica.
- El sistema deberá describir el negocio, el sitio, las preguntas frecuentes, el listado de balones y cada producto con datos estructurados (schema.org), incluido el precio y la disponibilidad.
- El sistema deberá publicar un mapa del sitio con la home, la página de regalos y las 23 fichas de compra, y un resumen del sitio para IA (`/llms.txt`).
- El sistema deberá permitir los bots de búsqueda y citación de IA y bloquear los de entrenamiento de IA.
- Cuando alguien entre a una dirección antigua `/balon/<slug>` de un balón existente, el sistema deberá redirigir de forma permanente (301) a su ficha `/detail/mundial-AAAA`.
- Si la dirección no existe, entonces el sistema deberá mostrar la página 404 con estado HTTP 404 y un enlace a la colección.

### RF-11 — Medición de la conversión
- Cuando el visitante abra cualquier enlace de WhatsApp, el sistema deberá registrar el evento `whatsapp_click` con solo dos datos: el lugar del enlace y la ruta de la página.
- Mientras no exista un aviso de consentimiento de cookies, el sistema no deberá cargar ninguna herramienta de analítica.
- El sistema no deberá enviar en ningún evento el nombre, la ciudad, el teléfono ni el mensaje del visitante.

## 5. Requisitos no funcionales

| RNF | Requisito | Línea base 2026-11-23 (`/verify release`, mediana de 3) | Estado |
|---|---|---|---|
| RNF-1 | Lighthouse móvil **Rendimiento ≥ 90** en home, ficha de compra, ficha NFC y regalos | home 59 · ficha 43 · ficha NFC 50 · regalos 90 | ❌ (B-2) |
| RNF-2 | Lighthouse móvil Accesibilidad ≥ 90 y **0 violaciones WCAG 2.2 AA** (axe) en las mismas rutas | 100 y 0 en las cuatro | ✅ |
| RNF-3 | Lighthouse móvil Buenas prácticas ≥ 90 | 100 en las cuatro | ✅ |
| RNF-4 | Lighthouse móvil SEO ≥ 90 (la ficha NFC no se mide en SEO, ADR 0002) | 100 en home, ficha y regalos | ✅ |
| RNF-5 | El sitio no guarda datos personales del visitante: el pedido sale por WhatsApp | Cumple (no hay base de datos ni almacenamiento del formulario) | ✅ |
| RNF-6 | Todo el contenido visible está en español de Colombia | Cumple | ✅ |

Detalle de la brecha de rendimiento (1 corrida de diagnóstico):
- **Ficha:** 19,7 s de bloqueo del hilo principal en móvil; LCP 5,1 s. Casi todo el tiempo de CPU se va en la presentación 3D.
- **Home:** CLS 0,195 (saltos de diseño), 2,3 s de bloqueo y 549 KiB de JavaScript sin usar.

## 6. Casos límite
| # | Situación | Comportamiento esperado | RF |
|---|---|---|---|
| CL-1 | Búsqueda con tildes o mayúsculas ("MÉXICO", "mexico") | Mismos resultados | RF-1 |
| CL-2 | Búsqueda de varias palabras ("tango 1978") | Solo balones que contengan todas | RF-1 |
| CL-3 | Época con búsqueda sin resultados | Mensaje de vacío y "Ver toda la colección" | RF-1 |
| CL-4 | `/detail/mundial-1942` (no hubo Mundial) o `/detail/abc` | Página 404, estado 404 | RF-3 |
| CL-5 | Balón sin campeón, final ni goleador cargados (p. ej. 2026) | Se omiten esas filas | RF-3 |
| CL-6 | Doble clic en "Enviar" del formulario | WhatsApp se abre una vez | RF-6 |
| CL-7 | El navegador bloquea la pestaña nueva | El enlace queda visible para abrirlo a mano | RF-6 |
| CL-8 | Nombre o ciudad con solo espacios | Error en el campo, no se envía | RF-6 |
| CL-9 | Pegar un texto de más de 500 caracteres en el mensaje (o de más de 60 en nombre o ciudad) | El campo lo corta en el máximo | RF-6 |
| CL-10 | Ficha del dueño de un balón agotado | No muestra precio, estado de stock ni pedido | RF-4, RF-7 |
| CL-11 | `/balon/<slug>` de un balón que no existe | Página 404 | RF-10 |
| CL-12 | Llegar a `/#contacto` desde otra página | La home se abre en la sección de contacto | RF-9 |

## 7. Fuera de alcance
- Cuentas de usuario: registro, inicio de sesión e historial de pedidos.
- Otros idiomas o versiones por país.

## 8. Brechas conocidas (estado actual vs. esta spec)
- **B-1 · Precio de la colección (principio 8).** La FAQ de la home dice "la colección completa de los 23 balones, **con precio especial**", pero no hay descuento (RF-2). Hay que corregir el texto.
- **B-2 · Rendimiento (principio 6).** RNF-1 no se cumple en tres de las cuatro rutas (ver sección 5).
- **B-3 · Analítica sin consentimiento (principio 5), latente.** Hoy no se carga ninguna analítica porque no hay un ID de GA4 configurado. Pero en cuanto se configure uno, el sitio la cargaría sin pedir consentimiento, lo que incumple RF-11. No bloquea el cierre de esta spec mientras el ID siga vacío; el aviso de consentimiento necesita su propia spec antes de activar GA4.

## 9. Criterios de finalización
- [ ] Cada RF tiene al menos una prueba automática o manual documentada, y pasa.
- [ ] B-1 corregida: ningún texto promete un descuento que no existe.
- [ ] B-2 corregida: `/verify release` en verde en las cuatro rutas (RNF-1 a RNF-4).
- [ ] Los datos sin confirmar quedan en la checklist de `specs/002-deploy-dokploy/spec.md` y no bloquean el cierre de esta spec.

## 10. Dudas abiertas
- [NECESITA ACLARACIÓN] Datos del Mundial 2026 (campeón, final y goleador): no están cargados. ¿Los completa el negocio o se dejan omitidos? → negocio.
- [NECESITA ACLARACIÓN] Tamaño de la réplica (≈ 10 cm) y guía de seguimiento del envío: sin confirmar; están en la checklist de la spec 002 → negocio.
- [NECESITA ACLARACIÓN] Pago en línea con carrito e inventario automático: no están en el sitio y **no** se descartaron. Son candidatos a specs futuras → negocio.
