import { Box3, Matrix4 } from "three";
import { expect, test } from "vitest";
import { PLANT_MOMENTS, PLATE, buildPlant } from "../src/scene/plant";

const plant = buildPlant();

test("la planta crece en cuatro momentos, y cada uno suma algo", () => {
  expect(PLANT_MOMENTS).toEqual(["arranque", "taller", "entrega", "naves"]);
  for (const moment of PLANT_MOMENTS) expect(plant[moment].length, moment).toBeGreaterThan(0);
});

test("son 17 piletas en la playa", () => {
  for (const { copies } of plant.entrega) expect(copies).toHaveLength(17);
});

test("todo entra en la placa y apoya en el piso", () => {
  for (const moment of PLANT_MOMENTS) {
    for (const { geometry, copies = [[0, 0]] } of plant[moment]) {
      geometry.computeBoundingBox();
      for (const [x, z] of copies) {
        const { min, max } = new Box3().copy(geometry.boundingBox!).applyMatrix4(new Matrix4().makeTranslation(x, 0, z));
        expect(Math.max(-min.x, max.x), moment).toBeLessThanOrEqual(PLATE.width / 2);
        expect(Math.max(-min.z, max.z), moment).toBeLessThanOrEqual(PLATE.depth / 2);
        expect(min.y, moment).toBeGreaterThanOrEqual(-0.01);
      }
    }
  }
});
