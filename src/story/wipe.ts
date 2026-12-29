import { range, smooth } from "../lib/math";

/** Cuánto se queda quieta cada foto, comparado con lo que tarda en entrar la siguiente. */
const HOLD = 0.4;

/** Cuánto entró la foto número `i` (de 1 en adelante; la 0 está siempre) con un avance `p` de 0 a 1. */
export function wipeAt(p: number, i: number, count: number): number {
  const total = count * HOLD + count - 1;
  const start = (i * HOLD + i - 1) / total;
  return smooth(range(p, start, start + 1 / total));
}
