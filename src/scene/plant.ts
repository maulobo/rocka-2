import { BufferAttribute, BufferGeometry, Matrix4, PlaneGeometry, Vector3 } from "three";
import { DELIVERIES, PLANT_TIMES, delivery, type Arrival } from "../story/plant";
import { buildEquipment, type EquipmentKind } from "./equipmentModels";
import { box, merge, mergeByMaterial, tube, v, type MaterialKey } from "./modelKit";
import { buildTank } from "./tank";

/** Los materiales propios de la maqueta, además de los de los equipos. */
export type PlantMaterial = MaterialKey | "slab" | "edge" | "grid" | "concrete" | "frame" | "panel" | "roofBlue" | "roofRed" | "sign";

export type PlantPiece = Arrival & { layers: { material: PlantMaterial; geometry: BufferGeometry }[] };

export const PLATE = { width: 86, depth: 58 } as const;

const { equipment, workshop, sheds } = PLANT_TIMES;

/** La planta en maqueta: qué piezas la forman, dónde van y cuándo llegan. */
export function buildPlant() {
  return {
    base: buildBase(),
    pieces: [...firstEquipment(), ...shed(WORKSHOP), ...insideWorkshop(), ...shed(NEW_SHED)],
    tank: finishedTank(),
    tankPieces: Array.from({ length: DELIVERIES }, (_, i) => ({ ...delivery(i), x: -36.4 + i * 4.55, z: 20.5 })),
  };
}

export type Plant = ReturnType<typeof buildPlant>;

function buildBase(): PlantPiece["layers"] {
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
function placed(kind: EquipmentKind, x: number, z: number, turn: number, scale: number): PlantPiece["layers"] {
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
  return list.map(([kind, x, z, turn, scale], i) => {
    const start = equipment + i * 0.016;
    return { start, end: start + 0.05, from: 7, layers: placed(kind, x, z, turn, scale) };
  });
}

type Shed = { x: number; z: number; width: number; length: number; eave: number; ridge: number; start: number; roof: "roofBlue" | "roofRed"; sign: boolean; open: boolean };

const WORKSHOP: Shed = { x: -26, z: -9, width: 22, length: 30, eave: 6.5, ridge: 9.8, start: workshop, roof: "roofBlue", sign: true, open: true };
const NEW_SHED: Shed = { x: 21, z: -9, width: 32, length: 30, eave: 8, ridge: 12.6, start: sheds, roof: "roofRed", sign: false, open: false };

const BAY = 5;

/** Una nave en el orden en que se monta: pórticos, correas, paneles y techo. */
function shed({ x, z, width, length, eave, ridge, start, roof, sign, open }: Shed): PlantPiece[] {
  const bays = Math.round(length / BAY);
  const at = (i: number) => z - length / 2 + i * BAY;
  const left = x - width / 2;
  const right = x + width / 2;
  const front = z + length / 2;
  const pieces: PlantPiece[] = [
    { start, end: start + 0.02, from: -0.4, layers: [{ material: "concrete", geometry: box(width + 1.6, 0.02, length + 1.6, x, 0.01, z) }] },
  ];

  for (let i = 0; i <= bays; i++) {
    const begin = start + 0.004 + (i / bays) * 0.045;
    const frame = merge([
      box(0.42, eave, 0.6, left, eave / 2, at(i)),
      box(0.42, eave, 0.6, right, eave / 2, at(i)),
      beam(v(left, eave, at(i)), v(x, ridge, at(i))),
      beam(v(right, eave, at(i)), v(x, ridge, at(i))),
    ]);
    pieces.push({ start: begin, end: begin + 0.035, from: -ridge, layers: [{ material: "frame", geometry: frame }] });
  }

  const purlins = [0, 0.25, 0.5, 0.75, 0.97].flatMap((t) =>
    [left, right].map((side) => box(0.16, 0.16, length + 0.4, side + (x - side) * t, eave + (ridge - eave) * t + 0.38, z)),
  );
  pieces.push({ start: start + 0.06, end: start + 0.095, from: 9, layers: [{ material: "frame", geometry: merge(purlins) }] });

  const panels = [
    box(0.16, eave - 0.1, length, left - 0.34, eave / 2, z),
    box(0.16, open ? eave * 0.4 : eave - 0.1, length, right + 0.34, open ? eave * 0.2 : eave / 2, z),
    box(width + 0.8, eave, 0.16, x, eave / 2, z - length / 2 - 0.4),
    gable(x, z - length / 2 - 0.4, width + 0.8, eave, ridge + 0.1),
    gable(x, front + 0.4, width + 0.8, eave, ridge + 0.1),
  ];
  const walls: PlantPiece["layers"] = [{ material: "panel", geometry: merge(panels) }];
  if (sign) walls.push({ material: "sign", geometry: new PlaneGeometry(8.4, 2.1).translate(x, eave + 1.18, front + 0.52) });
  pieces.push({ start: start + 0.075, end: start + 0.115, from: -ridge, layers: walls });

  const slope = Math.atan2(ridge - eave, width / 2);
  const reach = Math.hypot(width / 2, ridge - eave) + 0.75;
  for (const side of [-1, 1]) {
    for (let i = 0; i < bays; i++) {
      // La nave del taller queda a medio techar de un lado, para ver lo que pasa adentro.
      if (open && side > 0 && i >= bays / 2) continue;
      const begin = start + 0.09 + i * 0.006 + (side > 0 ? 0.008 : 0);
      const sheet = [box(reach, 0.16, BAY - 0.06, 0, 0, 0)];
      for (let rib = 0; rib < 5; rib++) sheet.push(box(reach, 0.12, 0.14, 0, 0.12, (rib - 2) * 1));
      const geometry = merge(sheet)
        .rotateZ(-side * slope)
        .translate(x + (side * (width / 2 + 0.35)) / 2, (eave + ridge) / 2 + 0.5, at(i) + BAY / 2);
      pieces.push({ start: begin, end: begin + 0.036, from: 8, layers: [{ material: roof, geometry }] });
    }
  }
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
function insideWorkshop(): PlantPiece[] {
  const raw = buildTank().parts.filter(({ material, center }) => material === "body" || (material === "black" && center.y < 0.6));
  const matrix = new Matrix4().makeRotationY(Math.PI / 2).setPosition(WORKSHOP.x + 2, 0.12, WORKSHOP.z + 7);
  const layers = [...mergeByMaterial(raw)].map(([material, geometry]) => ({ material, geometry: geometry.applyMatrix4(matrix) }));
  return [{ start: 0.485, end: 0.525, from: 6, layers }];
}

/** La pileta terminada, de costado a la fila. Se dibuja una vez y se repite 17. */
function finishedTank() {
  const { parts, decal } = buildTank();
  const layers = [...mergeByMaterial(parts.map((part) => (part.material === "body" ? { ...part, material: "white" as const } : part)))];
  return {
    layers: layers.map(([material, geometry]) => ({ material, geometry: geometry.rotateY(-Math.PI / 2) })),
    decal: decal.rotateY(-Math.PI / 2),
  };
}
