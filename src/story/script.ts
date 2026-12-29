import { lerp, range, smooth } from "../lib/math";

/** Un paso de una historia con scroll: entre qué avances se lee su texto. */
export type Step<Id extends string = string> = { id: Id; from: number; to: number };

/** El primer texto ya está al abrir y se va despacio; los demás entran y salen. */
export function opacityIn<Id extends string>(steps: readonly Step<Id>[], p: number, id: Id): number {
  const { from, to } = steps.find((step) => step.id === id)!;
  if (id === steps[0].id) return 1 - range(p, to - 0.06, to);
  return Math.min(range(p, from, from + 0.022), 1 - range(p, to - 0.02, to));
}

/** El paso que corresponde a un avance. Entre dos textos, el que está por venir. */
export function stepIn<Id extends string>(steps: readonly Step<Id>[], p: number): Id {
  return (steps.find(({ to }) => p <= to) ?? steps[steps.length - 1]).id;
}

/** Los dos cuadros clave que rodean a un avance, y cuánto falta entre uno y otro. El primer valor de cada uno es su avance. */
export function between<Key extends readonly number[]>(keys: readonly Key[], p: number) {
  let i = 0;
  while (i < keys.length - 2 && p > keys[i + 1][0]) i++;
  return { a: keys[i], b: keys[i + 1], t: smooth(range(p, keys[i][0], keys[i + 1][0])) };
}

export const mix = (a: readonly number[], b: readonly number[], t: number) => a.map((value, i) => lerp(value, b[i], t));

/** Pantallas angostas o verticales: el dibujo va centrado arriba y el texto abajo. */
export const isCompact = (width: number, height: number) => width < 760 || width < height;
