import { Box3 } from "three";
import { expect, test } from "vitest";
import { PLATE, buildPlant } from "../src/scene/plant";
import { PLANT_STEPS } from "../src/story/plant";

const { pieces, tankPieces } = buildPlant();
const bounds = (piece: (typeof pieces)[number]) => {
  const box = new Box3();
  for (const { geometry } of piece.layers) {
    geometry.computeBoundingBox();
    box.union(geometry.boundingBox!);
  }
  return box;
};

test("son 17 piletas en la playa", () => expect(tankPieces).toHaveLength(17));

test("todo entra en la placa y apoya en el piso", () => {
  for (const piece of pieces) {
    const { min, max } = bounds(piece);
    expect(Math.max(-min.x, max.x)).toBeLessThanOrEqual(PLATE.width / 2);
    expect(Math.max(-min.z, max.z)).toBeLessThanOrEqual(PLATE.depth / 2);
    expect(min.y).toBeGreaterThanOrEqual(-0.01);
  }
  for (const { x, z } of tankPieces) {
    expect(Math.abs(x)).toBeLessThan(PLATE.width / 2 - 2);
    expect(Math.abs(z)).toBeLessThan(PLATE.depth / 2 - 5);
  }
});

test("cada cosa se mueve mientras se lee su texto o justo antes", () => {
  const last = PLANT_STEPS.at(-1)!;
  for (const { start, end } of [...pieces, ...tankPieces]) {
    expect(end).toBeGreaterThan(start);
    expect(PLANT_STEPS.some(({ from, to }) => start >= from - 0.06 && start < Math.min(to, 1))).toBe(true);
    expect(end).toBeLessThanOrEqual(last.from + 0.16);
  }
});
