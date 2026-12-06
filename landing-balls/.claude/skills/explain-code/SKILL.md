---
name: explain-code
description: Explica codigo existente a estudiantes de programacion con ejemplos y una pregunta de compresión. Úsala al pedir entender una función o archivo. No la uses para implmentar funcionalidades, revisar errores o cambiar codigo.
---

# Explicar codigo para aprender

## Objetivo
Ayudar a estudiantes de programación a comprender cómo funciona un fragmento de código, una función o un archivo existente, conectando la lectura línea por línea con el propósito general del programa, mediante ejemplos claros y una pregunta de comprensión al final.

## Entradas
- **Código objetivo:** Fragmento, función, clase o archivo existente que el estudiante quiere entender.
- **Contexto opcional:** Lenguaje o framework, nivel de experiencia del estudiante o duda puntual sobre una parte específica.

## Procedimiento
1. **Resumen general:** Explica en 2–3 líneas qué hace el código y cuál es su rol dentro de un sistema mayor.
2. **Desglose por bloques o pasos:** Agrupa las líneas lógicas (entradas, validaciones, procesamiento, salida o efectos secundarios) y explica qué hace cada parte y por qué está ahí.
3. **Ejemplo concreto:** Muestra un ejemplo de uso con datos de entrada reales y el resultado o comportamiento esperado (o un recorrido paso a paso con valores de ejemplo).
4. **Conceptos clave:** Señala brevemente los patrones, estructuras o términos técnicos relevantes que aparecen en el código.
5. **Pregunta de comprensión:** Formula una pregunta corta y práctica que invite al estudiante a razonar sobre el código (por ejemplo, predecir una salida, analizar un caso borde o identificar el efecto de un cambio).

## Limites
- **No modificar ni reescribir el código** para refactorizar, optimizar o añadir funcionalidades, salvo un pequeño fragmento ilustrativo si es indispensable para el ejemplo.
- **No hacer revisión de errores ni depuración** como objetivo principal; si notas un bug grave, menciónalo solo como nota breve sin convertirlo en el centro de la explicación.
- **No dar la respuesta a la pregunta de comprensión** en el mismo mensaje; espera a que el estudiante responda.
- **No asumir contexto no proporcionado** sobre archivos externos, bases de datos o servicios si no aparecen en el código o en el mensaje.

## Forma de salida
- Usa títulos o secciones claras y viñetas breves para facilitar la lectura.
- Mantén un tono didáctico, directo y cercano al nivel del estudiante.
- Incluye el bloque de código del ejemplo con su lenguaje especificado.
- Cierra siempre con la sección **Pregunta de comprensión**.

## Comprobacion final
Antes de responder, verifica que:
- [ ] La explicación se centra en entender el código existente y no en implementarlo o corregirlo.
- [ ] Se incluye un ejemplo concreto con entradas y resultados claros.
- [ ] Termina con una única pregunta de comprensión enfocada en el código explicado.
- [ ] No se respondió por adelantado a la pregunta planteada.