import { expect, test } from "vitest";
import { wipeAt } from "../src/story/wipe";

const at = (p: number) => [1, 2, 3, 4].map((i) => wipeAt(p, i, 5));

test("arranca con la primera foto sola y termina con todas puestas", () => {
  expect(at(0)).toEqual([0, 0, 0, 0]);
  expect(at(1)).toEqual([1, 1, 1, 1]);
});

test("entra de a una: una foto no se mueve hasta que la anterior terminó", () => {
  for (let p = 0; p <= 1; p += 0.005) {
    expect(at(p).filter((w) => w > 0 && w < 1).length).toBeLessThanOrEqual(1);
  }
});

test("cada foto se queda quieta un rato antes de que entre la siguiente", () => {
  for (const shown of [0, 1, 2, 3, 4]) {
    const still = Array.from({ length: 1001 }, (_, i) => at(i / 1000)).filter(
      (w) => w.every((x) => x === 0 || x === 1) && w.filter((x) => x === 1).length === shown,
    );
    expect(still.length / 1001, `con ${shown} puestas`).toBeGreaterThan(0.05);
  }
});

test("volver para atrás deshace lo mismo", () => {
  let last = -1;
  for (let p = 0; p <= 1; p += 0.01) {
    const total = at(p).reduce((a, b) => a + b);
    expect(total).toBeGreaterThanOrEqual(last);
    last = total;
  }
});
