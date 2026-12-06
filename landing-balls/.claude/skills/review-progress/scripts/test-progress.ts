// Pruebas de la skill review-progress.
// Uso (desde la raíz del proyecto): node ".claude/skills/review-progress/scripts/test-progress.ts" [ruta]
// Sin argumento prueba src/app/core/utils/progress.ts.
// Salida: 0 = todas aprobadas, 1 = alguna falló, 2 = no se pudo probar.
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { pathToFileURL } from 'node:url';

interface Challenge {
  title: string;
  completed: boolean;
}

type ProgressFn = (challenges: readonly Challenge[]) => number;

interface TestCase {
  name: string;
  run: (progress: ProgressFn) => { expected: unknown; actual: unknown };
}

const DEFAULT_TARGET = 'src/app/core/utils/progress.ts';

function challenges(done: number, total: number): Challenge[] {
  return Array.from({ length: total }, (_, i) => ({
    title: `Reto ${i + 1}`,
    completed: i < done,
  }));
}

function deepFreeze(list: Challenge[]): readonly Challenge[] {
  list.forEach((item) => Object.freeze(item));
  return Object.freeze(list);
}

const cases: TestCase[] = [
  {
    name: 'Sin retos el progreso es 0',
    run: (progress) => ({ expected: 0, actual: progress([]) }),
  },
  {
    name: '1 de 3 completados redondea al entero más cercano (33.33 → 33)',
    run: (progress) => ({ expected: 33, actual: progress(challenges(1, 3)) }),
  },
  {
    name: '1 de 8 completados: empate exacto al entero par (12.5 → 12)',
    run: (progress) => ({ expected: 12, actual: progress(challenges(1, 8)) }),
  },
  {
    name: 'No modifica el arreglo ni sus objetos',
    run: (progress) => {
      const input = challenges(2, 5);
      const before = structuredClone(input);
      progress(deepFreeze(input));
      return { expected: before, actual: input };
    },
  },
];

// JSON.stringify muestra NaN como null; los números se imprimen tal cual.
function show(value: unknown): string {
  return typeof value === 'number' ? String(value) : JSON.stringify(value);
}

async function loadProgress(target: string): Promise<ProgressFn | null> {
  const path = resolve(process.cwd(), target);
  if (!existsSync(path)) {
    console.error(`No se pudo probar: no existe ${target} (buscado en ${path}).`);
    return null;
  }
  const mod: { progress?: unknown } = await import(pathToFileURL(path).href);
  if (typeof mod.progress !== 'function') {
    console.error(`No se pudo probar: ${target} no exporta una función "progress".`);
    return null;
  }
  return mod.progress as ProgressFn;
}

async function main(): Promise<void> {
  const target = process.argv[2] ?? DEFAULT_TARGET;
  const progress = await loadProgress(target);
  if (!progress) {
    process.exitCode = 2;
    return;
  }

  console.log(`Probando ${target}\n`);
  let passed = 0;
  for (const testCase of cases) {
    try {
      const { expected, actual } = testCase.run(progress);
      if (isDeepStrictEqual(expected, actual)) {
        passed++;
        console.log(`PASS  ${testCase.name}`);
      } else {
        console.log(`FAIL  ${testCase.name}`);
        console.log(`      esperado: ${show(expected)}`);
        console.log(`      obtenido: ${show(actual)}`);
      }
    } catch (error) {
      console.log(`FAIL  ${testCase.name}`);
      console.log(`      error: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  const failed = cases.length - passed;
  console.log(`\n${passed} aprobadas / ${failed} fallidas`);
  process.exitCode = failed === 0 ? 0 : 1;
}

await main();
