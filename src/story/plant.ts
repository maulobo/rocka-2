import { easeOut, range, smooth } from "../lib/math";
import { between, mix, opacityIn, stepIn, type Step } from "./script";

/** Guion de la planta que crece: dado un avance `p` de 0 a 1, qué está puesto y desde dónde se mira. Sin three. */

export type PlantStepId = "planta" | "arranque" | "taller" | "entrega" | "naves";

export const PLANT_STEPS: readonly Step<PlantStepId>[] = [
  { id: "planta", from: 0, to: 0.1 },
  { id: "arranque", from: 0.21, to: 0.34 },
  { id: "taller", from: 0.39, to: 0.55 },
  { id: "entrega", from: 0.6, to: 0.77 },
  { id: "naves", from: 0.815, to: 1.2 },
];

export const plantOpacity = (p: number, id: PlantStepId) => opacityIn(PLANT_STEPS, p, id);
export const plantStepAt = (p: number) => stepIn(PLANT_STEPS, p);

/** Cuándo empieza a entrar cada cosa. */
export const PLANT_TIMES = { equipment: 0.2, workshop: 0.36, deliveries: 0.59, sheds: 0.78 } as const;

/** La planta abre completa, se guarda bajo la placa entre estos dos avances y después crece desde cero. */
const STORED = [0.095, 0.185] as const;
const STORE_DEPTH = 15;

/** Algo que llega a su lugar entre dos avances. `from`: a qué altura arranca; negativo, sale de la placa. */
export type Arrival = { start: number; end: number; from: number };

export function placeAt(p: number, { start, end, from }: Arrival): { visible: boolean; y: number } {
  if (p < STORED[1]) {
    const stored = smooth(range(p, STORED[0], STORED[1]));
    return { visible: true, y: stored ? -STORE_DEPTH * stored : 0 };
  }
  const t = range(p, start, end);
  return { visible: t > 0, y: t < 1 ? (1 - easeOut(t)) * from : 0 };
}

export const DELIVERIES = 17;

/** Cómo llega la pileta número `i`: de a una, en fila. */
export function delivery(i: number): Arrival {
  const start = PLANT_TIMES.deliveries + i * 0.0064;
  return { start, end: start + 0.034, from: 14 };
}

/** Cuántas piletas ya apoyaron. */
export function deliveredAt(p: number): number {
  let landed = 0;
  for (let i = 0; i < DELIVERIES; i++) {
    const { start, end } = delivery(i);
    if (range(p, start, end) >= 0.6) landed++;
  }
  return landed;
}

export type PlantPose = {
  azimuth: number;
  elevation: number;
  distance: number;
  /** Adónde mira la cámara. */
  x: number;
  y: number;
  z: number;
  /** Corrimiento del encuadre, en fracción del ancho y del alto. */
  shiftX: number;
  shiftY: number;
};

type Key = readonly [p: number, azimuth: number, elevation: number, distance: number, x: number, y: number, z: number, shiftX: number, shiftY: number];

/** Apaisado: el texto va abajo a la izquierda y la planta arriba a la derecha. */
const WIDE: readonly Key[] = [
  [0, 34, 27, 166, 0, 0, 1, -0.125, 0.12],
  [0.09, 31, 27, 164, 0, 0, 1, -0.125, 0.12],
  [0.2, 28, 17, 44, -5, 1, 2, -0.17, 0.04],
  [0.33, 38, 17, 46, -5, 1, 2, -0.17, 0.04],
  [0.42, 27, 17, 67, -24, 5, -4, -0.195, 0],
  [0.55, 12, 16, 64, -24, 5, -4, -0.195, 0],
  [0.65, -14, 21, 134, 0, 0, 12, -0.09, 0.15],
  [0.76, -4, 22, 140, 0, 0, 10, -0.07, 0.15],
  [0.86, 26, 24, 164, 2, 0, 0, -0.12, 0.12],
  [1, 38, 28, 168, 0, 0, 1, -0.125, 0.12],
];
const WIDE_ASPECT = 1.45;

/** Vertical: la placa se mira a lo largo, para que llene la pantalla. */
const TALL: readonly Key[] = [
  [0, 66, 36, 268, 0, 0, 2, 0, 0.13],
  [0.09, 64, 36, 264, 0, 0, 2, 0, 0.13],
  [0.2, 34, 22, 100, -4.5, 1, 2, 0, 0.14],
  [0.33, 44, 22, 102, -4.5, 1, 2, 0, 0.14],
  [0.42, 30, 24, 146, -25, 3, -6, 0, 0.14],
  [0.55, 14, 23, 140, -25, 3, -6, 0, 0.14],
  [0.65, 54, 30, 246, -4, 0, 10, 0, 0.13],
  [0.76, 70, 32, 258, -2, 0, 8, 0, 0.13],
  [0.86, 60, 34, 262, 0, 0, 2, 0, 0.13],
  [1, 70, 37, 268, 0, 0, 2, 0, 0.13],
];
const TALL_ASPECT = 0.46;

export function plantPose(p: number, aspect: number, compact: boolean): PlantPose {
  const { a, b, t } = between(compact ? TALL : WIDE, p);
  const [, azimuth, elevation, distance, x, y, z, shiftX, shiftY] = mix(a, b, t);
  return { azimuth, elevation, distance: distance * fitTo(aspect, compact), x, y, z, shiftX, shiftY };
}

/** Cuánto alejarse para que la planta entre en esa pantalla sin meterse debajo del menú. */
function fitTo(aspect: number, compact: boolean): number {
  if (compact) return Math.min(1.35, Math.max(0.76, TALL_ASPECT / aspect));
  return Math.max(1, WIDE_ASPECT / aspect, aspect / 1.75);
}
