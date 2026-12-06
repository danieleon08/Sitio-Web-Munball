# Estándares PockSite para landings

## 1. Contenido y redacción
- **Español latinoamericano neutro con tuteo** ("tú puedes", "cuéntanos"). Nunca "vos" ni "usted", salvo que el brief lo pida.
- **Ortografía impecable**: revisa las tildes (también en mayúsculas: "DÍAS", "PRÓXIMO") y la concordancia.
- **Encuadre positivo**: habla de lo que el cliente logra. No respondas objeciones que el visitante todavía no tiene.
- **Nada de estadísticas sin fuente verificable.** Por ejemplo, no uses estos datos falsos o no verificables:
  - "88 % de las tarjetas de presentación se botan en una semana"
  - "80 % de los leads de ferias no reciben seguimiento"
  - "la atención humana es menor que la de un pez dorado"

  Si un texto necesita un dato, pídelo al cliente con su fuente.
- Los textos los aporta el cliente. Si el agente propone un microcopy (botones, labels), debe quedar en `brief.md` para aprobación.

## 2. Llamado a la acción (CTA)
- CTA por defecto: **WhatsApp** (`https://wa.me/<número>?text=<mensaje>`), salvo que el brief diga otra cosa.
- **Usa un mensaje precargado distinto según el botón** (hero, servicios, footer…) para que el cliente sepa desde dónde le escribieron. Ejemplo: `Hola, vi tu página y quiero información sobre <servicio>`.
- Agrega un botón flotante de WhatsApp en móvil si el brief no lo prohíbe.

## 3. Crédito PockSite (obligatorio)
Todas las landings llevan en el footer un crédito discreto:

```html
<a href="https://pocksite.com?utm_source=<cliente>&utm_medium=footer&utm_campaign=credito"
   target="_blank" rel="noopener">Hecho por PockSite</a>
```

Debe ser legible, en tamaño pequeño y con colores neutros del tema del cliente. No compite con la marca del cliente.

## 4. Infraestructura y deploy
- **Deploy:** Dokploy (Docker Swarm) sobre el VPS de PockSite en Hostinger. El deploy lo hace el humano. El agente **deja el repo listo para Dokploy**:
  - `Dockerfile` multi-stage: build de Angular y luego la imagen final.
    - Landing **prerenderizada/estática**: servir `dist/<app>/browser` con nginx.
    - **SSR**: correr el server de Node generado por `@angular/ssr`.
  - `.dockerignore` (`node_modules`, `dist`, `.angular`, `.env*`).
  - El puerto expuesto queda documentado en `proyecto.md`.
- **Dominios:**
  - Plan Lite: subdominio de pocksite.com.
  - Essencial y Premium: el cliente compra el dominio a su nombre y lo transfiere a **Cloudflare**, que administra PockSite. El agente no toca el DNS.
- **Servicios de PockSite disponibles** (coordinar con el humano; nunca configurarlos por cuenta propia):
  - **n8n** (n8n.pocksite.com): webhooks para formularios y automatizaciones.
  - **Supabase**: base de datos y autenticación (paneles admin de Premium).
  - **Wompi**: pasarela de pagos.
- Las URLs de webhooks y las llaves van en variables de entorno, nunca en el repo.

## 5. Repos y propiedad del código
- El código fuente es **propiedad de PockSite**; el cliente es dueño del sitio entregado, no del código. Los repos se crean en la cuenta u organización de PockSite, nunca en la del cliente.
- No incluyas en el repo información interna de PockSite (precios, notas, datos de facturación).

## 6. Calidad mínima
La define la skill `qa-entrega`. Resumen: compila, mobile-first, accesibilidad AA, SEO básico completo y Lighthouse móvil ≥ 90 en Performance.
