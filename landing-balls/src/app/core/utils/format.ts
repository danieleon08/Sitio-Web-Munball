const COP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** 129900 → "$ 129.900" */
export function formatCop(value: number): string {
  return COP.format(value);
}

const ROMAN: [number, string][] = [
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** 23 → "XXIII". Solo para números pequeños (ediciones del Mundial). */
export function toRoman(value: number): string {
  let rest = value;
  let out = '';
  for (const [n, symbol] of ROMAN) {
    while (rest >= n) {
      out += symbol;
      rest -= n;
    }
  }
  return out;
}
