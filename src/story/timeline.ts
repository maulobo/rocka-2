import { range, smooth } from "../lib/math";
import { between, mix, opacityIn, stepIn, type Step } from "./script";

/** Guion de la pileta: dado un avance `p` de 0 a 1, qué se ve. Sin estado y sin three. */

export type StepId = "plano" | "fabricacion" | "pintura" | "equipos" | "flota";

export const STEPS: readonly Step<StepId>[] = [
  { id: "plano", from: 0, to: 0.11 },
  { id: "fabricacion", from: 0.16, to: 0.385 },
  { id: "pintura", from: 0.415, to: 0.58 },
  { id: "equipos", from: 0.61, to: 0.785 },
  { id: "flota", from: 0.825, to: 1.2 },
];

export const FLEET_SIZE = 17;

export const stepOpacity = (p: number, id: StepId) => opacityIn(STEPS, p, id);
export const stepAt = (p: number) => stepIn(STEPS, p);

export const nightAt = (p: number) => smooth(range(p, 0.73, 0.89));
export const lampsAt = (p: number) => range(p, 0.765, 0.785);
export const fleetAt = (p: number) => range(p, 0.805, 0.94);

/** Cuánto bajó la pileta número `i` de las 16 que se suman a la primera. */
export function fleetDrop(p: number, i: number): number {
  const start = (i / (FLEET_SIZE - 1)) * 0.8;
  return range(fleetAt(p), start, start + 0.2);
}

export function landedCount(p: number): number {
  let landed = 1;
  for (let i = 0; i < FLEET_SIZE - 1; i++) if (fleetDrop(p, i) >= 0.7) landed++;
  return landed;
}

export type Pose = {
  azimuth: number;
  elevation: number;
  distance: number;
  targetY: number;
  /** Corrimiento del encuadre, en fracción del ancho y del alto. */
  shiftX: number;
  shiftY: number;
};

type Key = [p: number, azimuth: number, elevation: number, distance: number, targetY: number, shiftX: number, shiftY: number];

const KEYS: readonly Key[] = [
  [0, 42, 9, 21, 1.75, -0.125, 0.07],
  [0.09, 44, 9, 21, 1.75, -0.125, 0.07],
  [0.2, 60, 7, 23, 1.9, -0.14, 0],
  [0.36, 36, 14, 24.5, 1.9, -0.15, 0],
  [0.47, 20, 7, 26, 1.9, -0.16, 0],
  [0.575, 34, 8, 25, 1.9, -0.15, 0],
  [0.66, 52, 22, 24, 2, -0.15, 0],
  [0.775, 62, 9, 22, 2.2, -0.15, 0],
  [0.94, 38, 25, 76, 0, 0, -0.13],
  [1, 32, 22, 77, 0, 0, -0.13],
];

const WIDE = 60;

/** Ajusta un cuadro clave a la pantalla: que la pileta (o la flota) entre siempre a lo ancho. */
function fit(key: Key, aspect: number, compact: boolean): Key {
  const [p, azimuth, elevation, distance, targetY, shiftX, shiftY] = key;
  const fleet = distance > WIDE;
  const far = Math.max(distance, (fleet ? 101 : 24.5) / aspect);
  if (!compact) return [p, azimuth, elevation, far, targetY, shiftX, shiftY];
  const compactY = fleet ? -0.06 : p < 0.1 ? 0 : 0.15;
  return [p, azimuth, elevation, far, targetY, 0, compactY];
}

export function cameraAt(p: number, aspect: number, compact: boolean): Pose {
  const { a, b, t } = between(KEYS, p);
  const [, azimuth, elevation, distance, targetY, shiftX, shiftY] = mix(fit(a, aspect, compact), fit(b, aspect, compact), t);
  return { azimuth, elevation, distance, targetY, shiftX, shiftY };
}
