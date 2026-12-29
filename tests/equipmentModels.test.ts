import { Box3 } from "three";
import { expect, test } from "vitest";
import { EQUIPMENT_KINDS, buildEquipment } from "../src/scene/equipmentModels";

test.each(EQUIPMENT_KINDS)("%s tiene piezas y líneas", (kind) => {
  const model = buildEquipment(kind);
  expect(model.parts.length).toBeGreaterThan(2);
  expect(model.lines.length).toBeGreaterThan(12);
});

test.each(EQUIPMENT_KINDS)("%s apoya en el piso", (kind) => {
  const box = new Box3();
  for (const { geometry, center } of buildEquipment(kind).parts) {
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox!.clone().translate(center));
  }
  expect(box.min.y).toBeGreaterThan(-0.02);
  expect(box.min.y).toBeLessThan(0.12);
});
