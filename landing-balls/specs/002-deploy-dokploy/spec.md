# Spec 002 — Publicación en producción (Dokploy)

- Estado: borrador (pendiente de entrevista con `/spec-generator`)
- Fecha: 2026-11-23
- Constitución: `docs/constitution.md` v1.0.0

> Esta spec se completa después de la 001. Por ahora solo contiene los bloqueos del deploy que ya se conocen.

## Datos del negocio por confirmar antes del deploy
Principio 8 de la constitución: el sitio no publica precios, plazos ni disponibilidad que el negocio no haya confirmado. El deploy no se hace hasta marcar estas casillas. Cada dato se edita en un solo lugar: `src/app/core/config/site.config.ts`.

- [ ] **Tiempo de envío.** Hoy dice: "2 a 5 días hábiles según la ciudad" (placeholder). Campo: `SITE.shipping.time`.
- [ ] **Plazo de cambios.** Hoy son 5 días desde la entrega (supuesto). Campos: `SITE.returns.days` y `SITE.returns.summary`.
- [x] **Número de WhatsApp.** Confirmado (2026-11-24): `573182018778` / `+57 318 201 8778`. Correo confirmado: `dflp2005@gmail.com`. Probar un pedido real de punta a punta antes de publicar.
- [x] **Tamaño de la réplica.** Confirmado: "Réplica mini de ≈ 8 cm de diámetro" (2026-12-06). Campo: `SITE.ballSize`. Lo muestran la ficha de compra y la FAQ.
- [ ] **Guía de seguimiento del envío.** La FAQ promete "te compartimos la guía de seguimiento por WhatsApp" (sin confirmar). Si no se confirma, se quita la frase de la FAQ (`features/home/sections/faq/faq.ts`).

Ya confirmados por el negocio (2026-11-23): envío para regalo sin precio a la vista y medios de pago (transferencia, Nequi, Daviplata y tarjeta con link de pago). Falta quitarles la marca `// placeholder` a los medios de pago en `site.config.ts`.

## Dudas abiertas
- [NECESITA ACLARACIÓN] El resto de la spec (dominio, SSR en contenedor, verificación previa al deploy y rollback) se define en la entrevista.
