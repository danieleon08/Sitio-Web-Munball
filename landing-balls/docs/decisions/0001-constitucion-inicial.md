# ADR 0001 — Constitución inicial del proyecto

- Estado: aceptada
- Fecha: 2026-11-23
- Afecta a: `docs/constitution.md` v1.0.0

## Contexto
La landing de MundBall se construyó antes de adoptar Spec-Driven Development (SDD). No había reglas escritas que guiaran a las personas ni a los agentes de IA al decidir sobre stack, datos, calidad o contenido. Desde ahora el proyecto trabaja con SDD (constitución → spec → plan → tareas) y necesita un marco estable contra el cual revisar cada spec y cada cambio.

## Decisión
Se adopta la constitución v1.0.0 con 8 principios:
1. Stack mínimo.
2. La spec manda.
3. Lógica fuera de la vista.
4. Tests de lo que vende.
5. Una sola fuente por dato, cero datos personales.
6. Calidad medible.
7. Idioma.
8. Honestidad comercial.

También se fija la gobernanza: todo cambio a la constitución requiere un ADR en `docs/decisions/` y se versiona con SemVer.

Decisiones concretas tomadas al redactarla:
- **Analítica (principio 5):** se permite, pero solo agregada, después del consentimiento del visitante y sin datos personales en los eventos. No se prohíbe porque el sitio ya trae preparado GA4 con el evento `whatsapp_click`, que mide la conversión principal.
- **Calidad (principio 6):** Lighthouse móvil ≥ 90 en las cuatro categorías, con la mediana de 3 corridas, más WCAG 2.2 AA detectable automáticamente. Se exige al cerrar una spec y antes de cada deploy, no en cada tarea, para que el ciclo de desarrollo no se vuelva lento.
- **Idioma e honestidad (principios 7 y 8):** quedan separados porque protegen cosas distintas: la mantenibilidad del código y la confianza del cliente.

## Alternativas descartadas
- **Prohibir toda analítica:** dejaría al negocio sin forma de medir cuántos pedidos llegan por WhatsApp.
- **Lighthouse en cada tarea:** cada medición tarda varios minutos y una sola corrida varía demasiado; el costo no compensa en tareas de 20–30 minutos.
- **Constitución mínima de 6 principios (formato del curso):** no cubría la calidad medible ni la honestidad comercial, que son críticas para una tienda que usa marcas de terceros como referencia.

## Consecuencias
- Antes de poner un ID de GA4 en `site.config.ts` hay que implementar un aviso de consentimiento de cookies (Ley 1581 de 2012), con su propia spec.
- Hay que agregar a la verificación del proyecto una forma de medir Lighthouse (mediana de 3) y WCAG automático; hoy `verify` solo ejecuta build, tests y SSR.
- Los datos marcados como placeholder o supuesto (tiempo de envío, plazo de cambios, número de WhatsApp) deben confirmarse antes del primer deploy. La checklist está en `specs/002-deploy-dokploy/spec.md`.
