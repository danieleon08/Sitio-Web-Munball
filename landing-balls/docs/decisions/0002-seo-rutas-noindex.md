# ADR 0002 — Las rutas noindex a propósito no se miden en SEO

- Estado: aceptada
- Fecha: 2026-11-23
- Afecta a: `docs/constitution.md` 1.0.0 → 1.0.1 (parche: aclara el principio 6 sin cambiar su intención) · `.claude/ng-kit.json` → `releaseAudit`

## Contexto
El principio 6 exige Lighthouse móvil ≥ 90 en SEO para las rutas públicas, entre ellas la ficha NFC (`/detail/:mundial/info`). Esa ficha es `noindex, follow` a propósito: tiene el mismo contenido que la ficha de compra `/detail/:mundial` y no debe competir con ella en Google. En la primera auditoría (2026-11-23) Lighthouse le dio **66 en SEO**, y la única auditoría que fallaba era `is-crawlable` ("Page is blocked from indexing"). El puntaje no puede llegar a 90 sin quitar el `noindex`, que es justo lo que no se quiere.

## Decisión
Las rutas marcadas como noindex a propósito no se miden en la categoría SEO de Lighthouse. Se siguen exigiendo Rendimiento, Accesibilidad, Buenas prácticas y WCAG 2.2 AA. En `.claude/ng-kit.json` la ruta queda como `{ "path": "/detail/mundial-2014/info", "skip": ["seo"] }`.

Para que una ruta se excluya tienen que cumplirse las dos condiciones:
1. Es `noindex` a propósito y está documentada en AGENTS.md o en un ADR.
2. Su contenido indexable existe en otra URL canónica.

## Alternativas descartadas
- **Quitar el `noindex` de la ficha NFC:** duplicaría el contenido de `/detail/:mundial` y dividiría el posicionamiento entre dos URLs.
- **Sacar la ficha NFC de la auditoría (constitución 2.0.0):** dejaría sin medir el rendimiento y la accesibilidad de la página que abre cada cliente al escanear su caja.

## Consecuencias
- `/verify release` muestra el puntaje SEO de la ficha NFC como "(excluida)" y no lo usa para el veredicto.
- Toda ruta noindex nueva necesita cumplir las dos condiciones anteriores para usar `skip`.
