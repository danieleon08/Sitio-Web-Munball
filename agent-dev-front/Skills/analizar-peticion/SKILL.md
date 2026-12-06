---
name: analizar-peticion
description: Convierte el peticion.txt de un cliente en un brief.md estructurado y una lista de preguntas bloqueantes. Úsala siempre al recibir una petición nueva o actualizada en proyectos/clientXX/, antes de escribir cualquier código.
---

# Analizar petición

Objetivo: entender **qué necesita el cliente** y detectar **qué falta** antes de construir. Esta fase no genera código.

## Entradas
- `proyectos/clientXX/peticion.txt` (solo lectura)
- `proyectos/clientXX/proyecto.md` (si existe; si no, créalo con la plantilla de AGENTS.md)
- `contexto/` (servicios y estándares de PockSite)
- `memoria/MEMORIA.md`
- Assets del cliente, si los hay (logo, fotos, manual de marca)

## Pasos

1. **Lee todo** lo anterior. Si `peticion.txt` está vacío o es ilegible, detente y avísale al humano.
2. **Extrae la información** del cliente sin interpretar de más. Separa:
   - Lo que el cliente **dijo** explícitamente.
   - Lo que **infieres** (márcalo como `(inferido)`).
3. **Redacta `brief.md`** con la plantilla de abajo.
4. **Clasifica lo que falta** en `preguntas.md`:
   - **Bloqueante**: sin esto no se puede construir bien. Por ejemplo: **plan PockWeb**, objetivo de la landing, CTA principal, número de WhatsApp, marca (logo y colores), textos clave, dominio o idioma. Si lo pedido excede el plan (ver `contexto/planes-y-alcance.md`), también es bloqueante.
   - **No bloqueante**: se puede resolver con una propuesta razonable que el cliente valide después. Por ejemplo: orden de secciones, microcopys o íconos.
5. **Propón la estructura** de secciones en el brief (hero, beneficios, servicios, testimonios, FAQ, contacto…). Incluye solo las que tengan contenido real o pedido.
6. **Actualiza `proyecto.md`**:
   - Estado `Esperando cliente` si hay bloqueantes.
   - Estado `Analizando` (listo para aprobación) si no los hay.
7. **Reporta al humano**: resumen del brief en 3–5 líneas, las preguntas bloqueantes y el siguiente paso.

## Regla de salida
**No pases a `construir-landing-angular`** mientras haya preguntas bloqueantes sin respuesta o el humano no haya aprobado el brief. Cuando lleguen respuestas, regístralas en `proyecto.md` → *Decisiones*, actualiza el brief y vuelve a revisar.

## Plantilla `brief.md`

```markdown
# Brief — <Cliente>

**Versión:** 1 · **Fecha:** AAAA-MM-DD · **Estado:** Borrador | Aprobado

## 1. Negocio
- Qué hace el cliente:
- Público objetivo:
- Propuesta de valor (una frase):

## 2. Plan y alcance
- Plan PockWeb: Lite | Essencial | Premium
- Lo pedido que excede el plan:

## 3. Objetivo de la landing
- Objetivo principal (ej. captar leads, vender, reservar):
- CTA principal: <texto> → <acción: WhatsApp / formulario / link>
- CTA secundario:
- Métrica de éxito:

## 4. Marca
- Logo: <recibido / pendiente>
- Colores: primario #, secundario #, acento #, fondo #
- Tipografías:
- Tono de voz:
- Referencias visuales que le gustan:

## 5. Estructura propuesta
| # | Sección | Contenido | Fuente del contenido |
|---|---|---|---|
| 1 | Hero | | cliente / pendiente |

## 6. Requisitos técnicos
- Idioma(s):
- Dominio:
- WhatsApp del CTA y mensajes precargados por botón:
- Formularios / integraciones (n8n, analytics, pixel):
- SEO: palabras clave, ciudad o región:

## 7. Fuera de alcance
-

## 8. Supuestos (inferidos, por validar)
-
```

## Plantilla `preguntas.md`

```markdown
# Preguntas para <Cliente> — AAAA-MM-DD

## Bloqueantes
1. 

## No bloqueantes (tenemos propuesta)
1. <pregunta> — Propuesta: <lo que haríamos>
```

Escribe las preguntas para que el humano las pueda reenviar al cliente tal cual: claras, sin tecnicismos y en español.
