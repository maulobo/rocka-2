import { expect, test } from "vitest";
import { PLANT_STEPS, deliveredAt, placeAt, plantOpacity, plantPose, plantStepAt } from "../src/story/plant";

const every = (step: number) => Array.from({ length: Math.round(1 / step) + 1 }, (_, i) => i * step);

test("nunca hay dos textos a la vez", () => {
  for (const p of every(0.001)) {
    expect(PLANT_STEPS.filter(({ id }) => plantOpacity(p, id) > 0).length, `en ${p}`).toBeLessThanOrEqual(1);
  }
});

test("cada texto llega a verse entero, y el último se queda", () => {
  expect(plantOpacity(0, "planta")).toBe(1);
  expect(plantOpacity(0.28, "arranque")).toBe(1);
  expect(plantOpacity(0.48, "taller")).toBe(1);
  expect(plantOpacity(0.68, "entrega")).toBe(1);
  expect(plantOpacity(1, "naves")).toBe(1);
});

test("plantStepAt dice en qué paso está, también entre dos textos", () => {
  expect(plantStepAt(0)).toBe("planta");
  expect(plantStepAt(0.15)).toBe("arranque");
  expect(plantStepAt(0.48)).toBe("taller");
  expect(plantStepAt(0.7)).toBe("entrega");
  expect(plantStepAt(1)).toBe("naves");
});

test("al abrir está todo puesto; después se guarda y vuelve a su lugar", () => {
  const piece = { start: 0.42, end: 0.46, from: 9 };
  expect(placeAt(0, piece)).toEqual({ visible: true, y: 0 });
  expect(placeAt(0.3, piece).visible).toBe(false);
  expect(placeAt(0.43, piece).visible).toBe(true);
  expect(placeAt(0.43, piece).y).toBeGreaterThan(0);
  expect(placeAt(0.46, piece)).toEqual({ visible: true, y: 0 });
  expect(placeAt(1, piece)).toEqual({ visible: true, y: 0 });
});

test("nada aparece de golpe: antes de crecer ya está todo guardado", () => {
  const first = { start: 0.2, end: 0.25, from: -7 };
  expect(placeAt(0.195, first).visible).toBe(false);
  let last = 0;
  for (const p of every(0.001).filter((p) => p < 0.19)) {
    const { visible, y } = placeAt(p, first);
    if (!visible) continue;
    expect(y).toBeLessThanOrEqual(last);
    last = y;
  }
});

test("las piletas llegan de a una y terminan siendo 17", () => {
  expect(deliveredAt(0.57)).toBe(0);
  let last = 0;
  for (const p of every(0.001).filter((p) => p >= 0.57)) {
    const now = deliveredAt(p);
    expect(now - last).toBeGreaterThanOrEqual(0);
    expect(now - last).toBeLessThanOrEqual(1);
    last = now;
  }
  expect(last).toBe(17);
  expect(deliveredAt(0.755)).toBe(17);
});

test.each([[1.6, false], [0.46, true]] as const)("la cámara no pega saltos con proporción %d", (aspect, compact) => {
  let last = plantPose(0, aspect, compact);
  for (const p of every(0.002).slice(1)) {
    const pose = plantPose(p, aspect, compact);
    expect(Math.abs(pose.azimuth - last.azimuth), `giro en ${p}`).toBeLessThan(1.2);
    expect(Math.abs(pose.distance - last.distance) / last.distance, `distancia en ${p}`).toBeLessThan(0.05);
    last = pose;
  }
});
