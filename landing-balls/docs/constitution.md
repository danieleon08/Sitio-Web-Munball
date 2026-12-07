# Constitución — FutGallery

## Principios
1. **Stack mínimo.** Angular con SSR/prerender y contenido estático; sin backend ni
   dependencias nuevas salvo que un plan.md lo justifique con la alternativa descartada.
2. **La spec manda.** Ningún comportamiento nuevo entra sin un RF en specs/; si un
   requisito cambia, primero se actualiza la spec y después el código.
3. **Lógica fuera de la vista.** Precios, catálogo, contacto, SEO y enlaces de pedido
   viven en core/; los componentes solo presentan datos y emiten acciones.
4. **Tests de lo que vende.** Toda lógica de core/ tiene test; ninguna tarea se cierra
   sin verify en verde (build de producción, tests y SSR).
5. **Una sola fuente por dato, cero datos personales.** Cada dato del negocio existe en
   un único archivo versionado. El sitio no guarda datos del visitante: el pedido viaja
   por WhatsApp. Se permite analítica agregada solo si se carga después del
   consentimiento del visitante y ningún evento incluye datos personales (nombre,
   ciudad, teléfono ni mensaje).
6. **Calidad medible.** Las rutas públicas (home, ficha de compra, ficha NFC y regalos)
   cumplen Lighthouse móvil ≥ 90 en Rendimiento, Accesibilidad, Buenas prácticas y SEO
   (mediana de 3 corridas; las rutas noindex a propósito no se miden en SEO) y no
   tienen violaciones WCAG 2.2 AA detectables automáticamente. Se comprueba al cerrar
   una spec y antes de cada deploy.
7. **Idioma.** Identificadores en inglés; textos visibles, comentarios, commits, specs y
   ADR en español de Colombia.
8. **Honestidad comercial.** Nunca afirmar que los balones son oficiales o licenciados,
   ni publicar reseñas, precios, plazos o disponibilidad que el negocio no haya
   confirmado.

## Gobernanza
- Versión: 1.0.1 · Fecha: 2026-11-23 · Historial: docs/decisions/0001 (1.0.0), 0002 (1.0.1).
- Esta constitución prevalece sobre specs, planes y AGENTS.md; si chocan, se corrige
  el otro documento.
- Cambiarla requiere un ADR aprobado en docs/decisions/NNNN-titulo.md (contexto,
  decisión, alternativas descartadas, consecuencias) antes de editar este archivo.
- Versionado: mayor si se elimina o redefine un principio, menor si se agrega uno,
  parche si solo cambia la redacción. Cada cambio actualiza versión y fecha.
