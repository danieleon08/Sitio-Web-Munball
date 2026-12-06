# Reglas

- La entrada es un arreglo de objetos de retos válidos.
- Cada reto es un objeto con `title` como texto (`string`) y `completed` como booleano (`boolean`).
- El porcentaje es el número de completados dividido entre el total, por 100.
- El resultado se redondea como `round` de Python: al entero más cercano; en un empate exacto (.5), al entero par. `Math.round` no cumple esta regla (redondea 12.5 a 13, no a 12).
- Si no hay retos, el progreso es 0.
- La función no debe modificar el arreglo ni sus objetos.
- Validar entradas de otros tipos queda fuera del alcance de este ejercicio.

## Contrato esperado

```ts
export interface Challenge {
  title: string;
  completed: boolean;
}

export function progress(challenges: readonly Challenge[]): number;
```

Archivo: `src/app/core/utils/progress.ts`.
