import { BufferAttribute, BufferGeometry, Matrix4, PlaneGeometry, Vector3 } from "three";
import { buildEquipment, type EquipmentKind } from "./equipmentModels";
import { box, merge, mergeByMaterial, tube, v, type MaterialKey } from "./modelKit";
import { buildTank } from "./tank";

/** Los materiales propios de la maqueta, además de los de los equipos. */
export type PlantMaterial = MaterialKey | "slab" | "edge" | "grid" | "concrete" | "frame" | "panel" | "roofBlue" | "roofRed" | "sign" | "decal";

/** Una pieza de un solo material. `copies`: en qué lugares se repite; si no dice, va una vez y ya ubicada. */
export type PlantPiece = { material: PlantMaterial; geometry: BufferGeometry; copies?: [x: number, z: number][] };

export const PLATE = { width: 86, depth: 58 } as const;

/** Los momentos de la empresa. Cada uno suma sus piezas a las de los anteriores. */
export const PLANT_MOMENTS = ["arranque", "taller", "entrega", "naves"] as const;
export type PlantMoment = (typeof PLANT_MOMENTS)[number];

const DELIVERIES = 17;

/** La planta en maqueta: la placa y lo que se le suma en cada momento. */
export function buildPlant(): Record<"base" | PlantMoment, PlantPiece[]> {
  return {
    base: buildBase(),
    arranque: firstEquipment(),
    taller: [...shed(WORKSHOP), ...tankInProgress()],
    entrega: deliveredTanks(),
    naves: shed(NEW_SHED),
  };
}

function buildBase(): PlantPiece[] {
  const { width, depth } = PLATE;
  const lines: BufferGeometry[] = [];
  for (let x = -40; x <= 40; x += 5) lines.push(box(0.05, 0.02, depth, x, 0, 0));
  for (let z = -25; z <= 25; z += 5) lines.push(box(width, 0.02, 0.05, 0, 0, z));
  return [
    { material: "slab", geometry: box(width, 1.1, depth, 0, -0.56, 0) },
    { material: "edge", geometry: box(width + 1, 1.5, depth + 1, 0, -1.86, 0) },
    { material: "grid", geometry: merge(lines) },
  ];
}

/** Un equipo del catálogo, girado y apoyado en su lugar. */
function placed(kind: EquipmentKind, x: number, z: number, turn: number, scale: number): PlantPiece[] {
  const matrix = new Matrix4().makeRotationY(turn).scale(new Vector3(scale, scale, scale)).setPosition(x, 0, z);
  return [...mergeByMaterial(buildEquipment(kind).parts)].map(([material, geometry]) => ({
    material: material === "body" ? "white" : material,
    geometry: geometry.applyMatrix4(matrix),
  }));
}

function firstEquipment(): PlantPiece[] {
  const list: [EquipmentKind, number, number, number, number][] = [
    ["cisterna-gasoil", -7, 3, 0.5, 1],
    ["bomba", -1, 6, -0.3, 1.25],
    ["tanque", -2.5, -4, 0.35, 1],
    ["bomba", -8, 9, 0.2, 1.25],
  ];
  return list.flatMap(([kind, x, z, turn, scale]) => placed(kind, x, z, turn, scale));
}

type Shed = { x: number; z: number; width: number; length: number; eave: number; ridge: number; roof: "roofBlue" | "roofRed"; sign: boolean; open: boolean };

const WORKSHOP: Shed = { x: -26, z: -9, width: 22, length: 30, eave: 6.5, ridge: 9.8, roof: "roofBlue", sign: true, open: true };
const NEW_SHED: Shed = { x: 21, z: -9, width: 32, length: 30, eave: 8, ridge: 12.6, roof: "roofRed", sign: false, open: false };

const BAY = 5;

/** Una nave: pórticos, correas, paneles y techo. */
function shed({ x, z, width, length, eave, ridge, roof, sign, open }: Shed): PlantPiece[] {
  const bays = Math.round(length / BAY);
  const at = (i: number) => z - length / 2 + i * BAY;
  const left = x - width / 2;
  const right = x + width / 2;
  const back = z - length / 2;
  const front = z + length / 2;

  const frame: BufferGeometry[] = [];
  for (let i = 0; i <= bays; i++) {
    for (const side of [left, right]) {
      frame.push(box(0.42, eave, 0.6, side, eave / 2, at(i)), beam(v(side, eave, at(i)), v(x, ridge, at(i))));
    }
  }
  for (const t of [0, 0.25, 0.5, 0.75, 0.97]) {
    for (const side of [left, right]) {
      frame.push(box(0.16, 0.16, length + 0.4, side + (x - side) * t, eave + (ridge - eave) * t + 0.38, z));
    }
  }

  const panels = [
    box(0.16, eave - 0.1, length, left - 0.34, eave / 2, z),
    box(0.16, open ? eave * 0.4 : eave - 0.1, length, right + 0.34, open ? eave * 0.2 : eave / 2, z),
    box(width + 0.8, eave, 0.16, x, eave / 2, back - 0.4),
    gable(x, back - 0.4, width + 0.8, eave, ridge + 0.1),
    gable(x, front + 0.4, width + 0.8, eave, ridge + 0.1),
  ];

  const slope = Math.atan2(ridge - eave, width / 2);
  const reach = Math.hypot(width / 2, ridge - eave) + 0.75;
  const sheets: BufferGeometry[] = [];
  for (const side of [-1, 1]) {
    for (let i = 0; i < bays; i++) {
      // La nave del taller queda a medio techar de un lado, para ver lo que pasa adentro.
      if (open && side > 0 && i >= bays / 2) continue;
      const sheet = [box(reach, 0.16, BAY - 0.06, 0, 0, 0)];
      for (let rib = -2; rib <= 2; rib++) sheet.push(box(reach, 0.12, 0.14, 0, 0.12, rib));
      sheets.push(
        merge(sheet)
          .rotateZ(-side * slope)
          .translate(x + (side * (width / 2 + 0.35)) / 2, (eave + ridge) / 2 + 0.5, at(i) + BAY / 2),
      );
    }
  }

  const pieces: PlantPiece[] = [
    { material: "concrete", geometry: box(width + 1.6, 0.02, length + 1.6, x, 0.01, z) },
    { material: "frame", geometry: merge(frame) },
    { material: "panel", geometry: merge(panels) },
    { material: roof, geometry: merge(sheets) },
  ];
  if (sign) pieces.push({ material: "sign", geometry: new PlaneGeometry(8.4, 2.1).translate(x, eave + 1.18, front + 0.52) });
  return pieces;
}

const beam = (a: Vector3, b: Vector3) => tube(a, b, 0.3, 4);

/** El triángulo de chapa que cierra el frente entre las paredes y el techo. */
function gable(x: number, z: number, width: number, eave: number, ridge: number): BufferGeometry {
  const half = 0.08;
  const a = [x - width / 2, eave - 0.1], b = [x + width / 2, eave - 0.1], c = [x, ridge];
  const triangles = [
    [...a, z + half, ...b, z + half, ...c, z + half],
    [...b, z - half, ...a, z - half, ...c, z - half],
  ];
  const geometry = new BufferGeometry().setAttribute("position", new BufferAttribute(new Float32Array(triangles.flat()), 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** Adentro del taller, una pileta que recién se está armando: chapa sin pintar sobre su patín. */
function tankInProgress(): PlantPiece[] {
  const raw = buildTank().parts.filter(({ material, center }) => material === "body" || (material === "black" && center.y < 0.6));
  const matrix = new Matrix4().makeRotationY(Math.PI / 2).setPosition(WORKSHOP.x + 2, 0.12, WORKSHOP.z + 7);
  return [...mergeByMaterial(raw)].map(([material, geometry]) => ({ material, geometry: geometry.applyMatrix4(matrix) }));
}

/** Las piletas terminadas, en fila. */
function deliveredTanks(): PlantPiece[] {
  const copies = Array.from({ length: DELIVERIES }, (_, i): [number, number] => [-36.4 + i * 4.55, 20.5]);
  const { parts, decal } = buildTank();
  const painted = parts.map((part) => (part.material === "body" ? { ...part, material: "white" as const } : part));
  return [...mergeByMaterial(painted), ["decal", decal] as const].map(([material, geometry]) => ({
    material,
    geometry: geometry.rotateY(-Math.PI / 2),
    copies,
  }));
}
