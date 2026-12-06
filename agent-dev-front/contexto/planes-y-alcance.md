# Planes PockWeb y su efecto en el alcance

El plan de cada cliente se anota en `proyectos/clientXX/proyecto.md` → **Plan**. **Si no está definido, pregúntalo antes de construir**: cambia la estructura, el dominio y las funcionalidades.

> El agente **no** maneja precios ni cotizaciones. Eso lo hace el humano.

| | **Lite** | **Essencial** | **Premium** |
|---|---|---|---|
| Diseño | Estructura y secciones **predefinidas** (plantilla base) | A la medida | A la medida |
| Dominio | Subdominio de pocksite.com (`<cliente>.pocksite.com`) | Dominio propio del cliente | Dominio propio del cliente |
| Tiempo de entrega | 1 semana (proceso corto) | Según cotización | Según cotización |
| Panel de administración | ❌ | ❌ | ✅ |
| Automatizaciones (chatbot, agendamiento, WhatsApp API) | ❌ | Solo lo que el cliente pidió explícitamente | ✅ (vía PockTools) |
| Actualizaciones de contenido al mes | Hasta 5 | Hasta 5 | Según acuerdo |
| Tarjeta NFC | Incluida | Incluida y personalizada | Incluida y personalizada |

## Cómo aplica el agente cada plan

### Lite
- Usa la **plantilla base Lite**. No agregues secciones fuera de ella. Si el cliente pide más, anótalo en `preguntas.md` como posible cambio a Essencial.
- Personaliza solo tokens de marca (colores, tipografía, logo), textos e imágenes.
- Prioriza la velocidad de entrega: nada de animaciones ni componentes a medida.
- `TODO(humano):` la plantilla base Lite aún no está definida. Cuando exista, documentar aquí su ruta y sus secciones.

### Essencial
- Diseño y estructura a la medida, según el brief.
- Integraciones **solo** si el cliente las pidió y están en el brief.

### Premium
- Puede incluir panel de administración y automatizaciones. Esas partes involucran backend (Supabase, n8n), así que:
  - El agente construye la parte **frontend** y define la interfaz esperada (endpoints, payloads) en `proyecto.md`.
  - La configuración del backend la hace el humano o el responsable de infraestructura.

## Regla para todos los planes
El contenido debe ser **fácil de actualizar**: todos los textos e imágenes centralizados en `content/content.ts`. Las actualizaciones mensuales del cliente deberían tocar solo ese archivo y `public/`.
