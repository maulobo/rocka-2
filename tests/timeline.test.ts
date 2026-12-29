import { expect, test } from "vitest";
import { isCompact } from "../src/story/script";
import { STEPS, cameraAt, landedCount, nightAt, stepAt, stepOpacity } from "../src/story/timeline";

test("nunca hay dos textos a la vez", () => {
  for (let p = 0; p <= 1; p += 0.001) {
    expect(STEPS.filter((s) => stepOpacity(p, s.id) > 0).length).toBeLessThanOrEqual(1);
  }
});

test("cada texto llega a verse entero, y el último se queda", () => {
  expect(stepOpacity(0, "plano")).toBe(1);
  expect(stepOpacity(0.3, "fabricacion")).toBe(1);
  expect(stepOpacity(0.5, "pintura")).toBe(1);
  expect(stepOpacity(0.7, "equipos")).toBe(1);
  expect(stepOpacity(1, "flota")).toBe(1);
});

test("la flota cuenta de 1 a 17 sin retroceder", () => {
  expect(landedCount(0)).toBe(1);
  expect(landedCount(1)).toBe(17);
  for (let p = 0, last = 1; p <= 1; p += 0.002) {
    const n = landedCount(p);
    expect(n).toBeGreaterThanOrEqual(last);
    last = n;
  }
});

test("anochece recién con la pileta terminada", () => {
  expect(nightAt(0.72)).toBe(0);
  expect(nightAt(0.9)).toBe(1);
});

test("en celular la pileta entra a lo ancho", () => {
  const aspect = 390 / 844;
  for (const p of [0, 0.3, 0.5, 0.7]) {
    expect(cameraAt(p, aspect, true).distance).toBeGreaterThanOrEqual(24.5 / aspect - 0.01);
  }
});

test("la cámara no pega saltos", () => {
  for (const [aspect, compact] of [[1.6, false], [0.46, true]] as const) {
    let last = cameraAt(0, aspect, compact);
    for (let p = 0.002; p <= 1; p += 0.002) {
      const pose = cameraAt(p, aspect, compact);
      expect(Math.abs(pose.azimuth - last.azimuth)).toBeLessThan(1);
      expect(Math.abs(pose.distance - last.distance) / last.distance).toBeLessThan(0.04);
      last = pose;
    }
  }
});

test("stepAt dice en qué paso está la historia, también entre dos textos", () => {
  expect(stepAt(0)).toBe("plano");
  expect(stepAt(0.14)).toBe("fabricacion");
  expect(stepAt(0.5)).toBe("pintura");
  expect(stepAt(0.6)).toBe("equipos");
  expect(stepAt(1)).toBe("flota");
});

test.each([
  [390, 844, true],
  [768, 1024, true],
  [1024, 768, false],
  [1440, 900, false],
])("en %i × %i el encuadre de celular es %s", (width, height, compact) => expect(isCompact(width, height)).toBe(compact));
