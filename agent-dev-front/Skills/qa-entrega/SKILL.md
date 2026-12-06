---
name: qa-entrega
description: Verifica que una landing en Angular cumple el brief y los estándares de PockSite (build, responsive, accesibilidad, SEO, rendimiento, contenido) y genera el reporte entrega.md. Úsala al terminar construir-landing-angular y antes de decir que algo está listo.
---

# QA y entrega

Objetivo: **demostrar** que la landing está lista, con evidencia, no con suposiciones. Si algo falla, corrígelo (vuelve a `construir-landing-angular`) y repite el QA. No marques como aprobado lo que no verificaste.

## Checklist

### 1. Build y código
- [ ] `ng build` en modo producción termina sin errores.
- [ ] Lint y tests (si el repo los tiene) pasan.
- [ ] Ningún error en la consola del navegador al cargar la página.
- [ ] No hay secretos en el repo (busca `key`, `token`, `secret` y URLs de webhooks).
- [ ] No hay colores hex sueltos fuera de los tokens del tema.
- [ ] `docker build` funciona y el contenedor sirve la página en el puerto anotado en `proyecto.md`.

### 2. Fidelidad al brief
- [ ] Todas las secciones del brief existen, en el orden acordado.
- [ ] Los textos coinciden con lo que entregó el cliente. Sin `lorem`; cada `TODO(cliente):` está aprobado.
- [ ] El CTA principal hace la acción correcta (abre el WhatsApp con el número y mensaje correctos, o el formulario envía y muestra los estados de éxito y error).
- [ ] Logo, colores y tipografías son los de la marca.
- [ ] Todos los links funcionan; los externos usan `target="_blank" rel="noopener"`.
- [ ] El alcance respeta el plan PockWeb del cliente.
- [ ] El footer tiene el crédito "Hecho por PockSite" con UTM.
- [ ] La redacción usa tuteo, la ortografía está revisada (incluidas las tildes en mayúsculas) y no hay estadísticas sin fuente.

### 3. Responsive
Revisa en **360, 768, 1280 y 1920 px** (con `ng serve` y el navegador):
- [ ] No hay scroll horizontal.
- [ ] Los textos son legibles y no se cortan; las imágenes no se deforman.
- [ ] El menú móvil funciona (abre, cierra y navega).
- [ ] Los botones táctiles miden al menos 44×44 px.

### 4. Accesibilidad
- [ ] Hay un único `<h1>` y los headings no saltan niveles.
- [ ] Todas las imágenes tienen `alt` adecuado.
- [ ] El contraste cumple AA (texto normal 4.5:1, texto grande 3:1).
- [ ] La página es navegable solo con teclado y el foco es visible.
- [ ] Los formularios tienen labels y errores anunciados.
- [ ] Se respeta `prefers-reduced-motion`.

### 5. SEO
- [ ] `title` (≤ 60 caracteres) y `meta description` (≤ 160) únicos y en el idioma correcto.
- [ ] Open Graph (título, descripción, imagen 1200×630) y favicon.
- [ ] `canonical`, `robots.txt` y `sitemap.xml`.
- [ ] El HTML prerenderizado contiene el contenido principal (si se usa SSR/prerender).

### 6. Rendimiento
- [ ] Lighthouse (móvil) — objetivo: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95. Si no se alcanza, explica por qué.
- [ ] La imagen del hero tiene `priority`; el resto carga de forma diferida.
- [ ] Las imágenes están en WebP/AVIF y con un tamaño razonable (idealmente < 200 KB cada una).
- [ ] Las secciones bajo el pliegue usan `@defer`.

## Generar `entrega.md`

Escríbelo en `proyectos/clientXX/entrega.md`, en español, para que el humano lo pueda compartir:

```markdown
# Entrega — <Cliente> · AAAA-MM-DD

**Repo:** <url> · **Rama:** feat/landing-<cliente> · **Último commit:** <hash>

## Resumen
<2–3 líneas: qué se construyó>

## Secciones
- Hero — ✅
- ...

## Resultados de QA
| Área | Resultado | Notas |
|---|---|---|
| Build | ✅ | |
| Responsive | ✅ | |
| Accesibilidad | ✅ | |
| SEO | ⚠️ | falta imagen OG del cliente |
| Lighthouse móvil | P 94 · A 100 · BP 100 · SEO 100 | |

## Pendientes del cliente
- TODO(cliente): ...

## Pasos para el humano
1. Revisar y hacer merge de la rama.
2. Deploy en Dokploy (puerto <X>) y configurar el dominio o subdominio en Cloudflare.
3. Configurar variables de entorno: <lista, sin valores>.
```

## Cierre
1. Actualiza `proyecto.md` → **Estado: Entregado** (o `Construyendo` si el QA falló y vuelves a construir).
2. Si aprendiste algo reutilizable para otros clientes, agrega una línea a `memoria/MEMORIA.md`.
3. Reporta al humano: resultado general, lo que quedó pendiente y lo que necesita hacer él.
