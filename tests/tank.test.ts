import { expect, test } from "vitest";
import { buildTank } from "../src/scene/tank";

const tank = buildTank();

test("modelo completo y liviano", () => {
  expect(tank.welds).toHaveLength(24);
  expect(tank.lamps).toHaveLength(2);
  expect(tank.parts.every((q) => q.start >= 0.1 && q.end <= 0.78 && q.start < q.end)).toBe(true);
  const triangles = tank.parts.reduce((n, q) => n + q.geometry.attributes.position.count / 3, 0);
  expect(triangles).toBeGreaterThan(2000);
  expect(triangles).toBeLessThan(8000);
});

test("cada pieza terminada queda dentro de la huella de la pileta", () => {
  for (const { geometry, center } of tank.parts) {
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!.clone().translate(center);
    expect(box.min.x).toBeGreaterThan(-6);
    expect(box.max.x).toBeLessThan(6);
    expect(box.min.y).toBeGreaterThan(-0.05);
    expect(box.max.y).toBeLessThan(6);
  }
});

test("el plano está listo antes de que llegue la primera pieza y se borra al montarla", () => {
  expect(tank.lines.length).toBeGreaterThan(300);
  const ends = new Set(tank.parts.map((q) => q.end));
  expect(tank.lines.every((l) => ends.has(l.until))).toBe(true);
});

test("todas las visitas ven la misma pileta", () => {
  const again = buildTank();
  expect(again.parts.map((q) => q.from.toArray())).toEqual(tank.parts.map((q) => q.from.toArray()));
});
