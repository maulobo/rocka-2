import {
  BoxGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  ExtrudeGeometry,
  Shape,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { Model, box, merge, tube, v, type MaterialKey } from "./modelKit";
import { TANK, addRoofFences, addSkids, addStairs, buildTank } from "./tank";

export const EQUIPMENT_KINDS = [
  "pileta-agitacion",
  "pileta-acumulacion",
  "bomba",
  "cisterna-gasoil",
  "cisterna-agua",
  "tanque",
  "tablero",
  "estructura",
  "skid",
  "piping",
  "modulo",
] as const;
export type EquipmentKind = (typeof EQUIPMENT_KINDS)[number];

type Axis = "x" | "y" | "z";

/** Lados de un cilindro: muchos para la pieza, pocos para que en el plano se lean las generatrices. */
const SOLID = 40;
const DRAWN = 12;

function drum(radius: number, length: number, axis: Axis, x: number, y: number, z: number, sides = SOLID) {
  const g = new CylinderGeometry(radius, radius, length, sides);
  if (axis === "x") g.rotateZ(Math.PI / 2);
  if (axis === "z") g.rotateX(Math.PI / 2);
  return g.translate(x, y, z);
}

/** Tanque horizontal con cabezales bombeados. */
function vessel(radius: number, length: number, y: number, sides = SOLID) {
  const head = (side: 1 | -1) =>
    new SphereGeometry(radius, sides, sides === SOLID ? 16 : 3, 0, Math.PI * 2, 0, Math.PI / 2)
      .scale(1, 0.32, 1)
      .rotateZ(-side * (Math.PI / 2))
      .translate((side * length) / 2, y, 0);
  return merge([new CylinderGeometry(radius, radius, length, sides, 1, true).rotateZ(Math.PI / 2).translate(0, y, 0), head(1), head(-1)]);
}

/** Agrega una pieza redonda con su versión simplificada para el plano. */
function addRound(model: Model, material: MaterialKey, build: (sides: number) => BufferGeometry) {
  model.add(build(SOLID), material, { outline: build(DRAWN) });
}

/** Brida con bulones; `axis` es hacia dónde mira. */
function flange(radius: number, axis: Axis, x: number, y: number, z: number, sides: number) {
  const pieces = [drum(radius, 0.09, axis, x, y, z, sides)];
  if (sides !== SOLID) return merge(pieces);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const p = Math.cos(a) * radius * 0.8;
    const q = Math.sin(a) * radius * 0.8;
    const [dx, dy, dz] = axis === "x" ? [0, p, q] : axis === "y" ? [p, 0, q] : [p, q, 0];
    pieces.push(drum(radius * 0.09, 0.15, axis, x + dx, y + dy, z + dz, 6));
  }
  return merge(pieces);
}

/** Cuna que abraza por debajo a un tanque horizontal. */
function saddle(radius: number, centerY: number, baseY: number, x: number) {
  const half = radius * 0.86;
  const shape = new Shape();
  shape.moveTo(-half, baseY);
  shape.lineTo(half, baseY);
  shape.lineTo(half, centerY - Math.sqrt(radius ** 2 - half ** 2));
  const open = Math.asin(half / radius);
  shape.absarc(0, centerY, radius, -Math.PI / 2 + open, -Math.PI / 2 - open, true);
  return new ExtrudeGeometry(shape, { depth: 0.16, bevelEnabled: false, curveSegments: 14 })
    .translate(0, 0, -0.08)
    .rotateY(Math.PI / 2)
    .translate(x, 0, 0);
}

function addLadder(model: Model, x: number, z: number, top: number, side: 1 | -1) {
  const rails = [-0.24, 0.24].map((dx) => tube(v(x + dx, 0.12, z), v(x + dx, top, z), 0.03, 6));
  const rungs = Math.floor((top - 0.3) / 0.32);
  const steps = Array.from({ length: rungs }, (_, i) =>
    tube(v(x - 0.24, 0.42 + i * 0.32, z), v(x + 0.24, 0.42 + i * 0.32, z), 0.022, 6),
  );
  const ties = [0.5, top - 0.3].map((y) => tube(v(x, y, z), v(x, y, z - side * 0.35), 0.022, 6));
  const outline = [-0.24, 0.24].flatMap((dx) => [v(x + dx, 0.12, z), v(x + dx, top, z)]);
  for (let i = 0; i < rungs; i++) outline.push(v(x - 0.24, 0.42 + i * 0.32, z), v(x + 0.24, 0.42 + i * 0.32, z));
  model.add(merge([...rails, ...steps, ...ties]), "yellow", { outline });
}

function addManhole(model: Model, x: number, top: number) {
  addRound(model, "steel", (sides) =>
    merge([drum(0.34, 0.26, "y", x, top + 0.08, 0, sides), flange(0.44, "y", x, top + 0.24, 0, sides)]),
  );
}

/** Pileta de acumulación: cuerpo en U sobre patines, con cartelas y escalera en la punta. */
function buildAccumulationTank(model: Model) {
  const { L, W, TOP, Y0 } = TANK;
  const radius = W / 2;
  const centerY = Y0 + 0.14 + radius;
  const body = (segments: number) => {
    const shape = new Shape();
    shape.moveTo(-radius, TOP);
    shape.lineTo(-radius, centerY);
    shape.absarc(0, centerY, radius, Math.PI, Math.PI * 2, false);
    shape.lineTo(radius, TOP);
    shape.closePath();
    return new ExtrudeGeometry(shape, { depth: L, bevelEnabled: false, curveSegments: segments })
      .translate(0, 0, -L / 2)
      .rotateY(Math.PI / 2);
  };
  model.add(body(32), "white", { outline: body(6) });
  model.add(box(L + 0.1, 0.16, W + 0.12, 0, TOP - 0.08, 0), "white");

  const gusset = new Shape();
  const start = -1.2;
  gusset.moveTo(radius + 0.06, centerY);
  gusset.lineTo(radius + 0.06, 0.4);
  gusset.lineTo(radius * Math.cos(start), 0.4);
  gusset.absarc(0, centerY, radius, start, 0, false);
  const ribs = [-3.9, -1.3, 1.3, 3.9].flatMap((x) =>
    [-1, 1].map((side) =>
      new ExtrudeGeometry(gusset, { depth: 0.14, bevelEnabled: false, curveSegments: 10 })
        .translate(0, 0, -0.07)
        .rotateY((-side * Math.PI) / 2)
        .translate(x, 0, 0),
    ),
  );
  model.add(merge(ribs), "white");

  const hatch = [box(0.95, 0.95, 0.5, 2.6, 0.98, radius - 0.25)];
  for (let i = 0; i < 5; i++) {
    for (const side of [-0.42, 0.42]) {
      const t = -0.42 + i * 0.21;
      hatch.push(drum(0.03, 0.05, "z", 2.6 + side, 0.98 + t, radius + 0.02, 6), drum(0.03, 0.05, "z", 2.6 + t, 0.98 + side, radius + 0.02, 6));
    }
  }
  model.add(merge(hatch), "white", { outline: hatch[0].clone() });
  addSkids(model);
  addStairs(model);
  addRoofFences(model);
}

/** Bomba centrífuga con motor eléctrico, acople protegido y base. */
function buildPump(model: Model) {
  const axisY = 1.12;
  const beam = (z: number) => box(4.5, 0.26, 0.2, 0, 0.13, z);
  const cross = (x: number) => box(0.2, 0.2, 1.3, x, 0.15, 0);
  model.add(merge([beam(0.65), beam(-0.65), cross(-2.1), cross(-0.7), cross(0.7), cross(2.1)]), "black");
  model.add(box(4.2, 0.06, 1.5, 0, 0.29, 0), "dark");

  const fins = (sides: number) => {
    const pieces: BufferGeometry[] = [drum(0.6, 1.7, "x", -1.15, axisY, 0, sides), drum(0.52, 0.2, "x", -2.08, axisY, 0, sides)];
    if (sides === SOLID) {
      for (let i = 0; i < 28; i++) {
        pieces.push(
          new BoxGeometry(1.5, 0.12, 0.03)
            .translate(0, 0.64, 0)
            .rotateX((i / 28) * Math.PI * 2)
            .translate(-1.15, axisY, 0),
        );
      }
    }
    return merge([...pieces, box(0.5, 0.36, 0.42, -1.1, axisY + 0.78, 0), box(1.2, 0.5, 0.9, -1.15, 0.52, 0)]);
  };
  addRound(model, "blue", fins);
  addRound(model, "yellow", (sides) => merge([drum(0.34, 0.62, "x", 0.05, axisY, 0, sides), box(0.5, 0.7, 0.5, 0.05, 0.62, 0)]));
  addRound(model, "steel", (sides) => merge([drum(0.28, 0.6, "x", 0.62, axisY, 0, sides), drum(0.42, 0.12, "x", 0.9, axisY, 0, sides)]));
  addRound(model, "white", (sides) =>
    merge([
      drum(0.78, 0.46, "x", 1.24, axisY, 0, sides),
      new TorusGeometry(0.66, 0.26, sides === SOLID ? 16 : 5, sides).rotateY(Math.PI / 2).translate(1.24, axisY, 0),
      drum(0.27, 1.3, "y", 1.24, axisY + 0.95, -0.52, sides),
      drum(0.34, 0.5, "x", 1.7, axisY, 0, sides),
      box(0.5, 0.36, 0.9, 1.24, 0.4, 0),
    ]),
  );
  addRound(model, "steel", (sides) =>
    merge([flange(0.5, "y", 1.24, axisY + 1.62, -0.52, sides), flange(0.56, "x", 1.98, axisY, 0, sides)]),
  );
  model.add(merge([drum(0.33, 0.02, "x", 2.04, axisY, 0), drum(0.27, 0.02, "y", 1.24, axisY + 1.68, -0.52)]), "dark", { outline: [] });
}

/** Cisterna de gasoil: tanque dentro de su batea, con surtidor. */
function buildFuelCistern(model: Model) {
  const y = 1.72;
  model.add(merge([box(6.3, 0.16, 0.22, 0, 0.08, 1.05), box(6.3, 0.16, 0.22, 0, 0.08, -1.05)]), "black");
  const wall = 0.06;
  const [length, height, width] = [6.2, 0.85, 2.7];
  model.add(
    merge([
      box(length, wall, width, 0, 0.19, 0),
      ...[1, -1].map((s) => box(length, height, wall, 0, 0.19 + height / 2, (s * width) / 2)),
      ...[1, -1].map((s) => box(wall, height, width, (s * length) / 2, 0.19 + height / 2, 0)),
      ...[-2, -1, 0, 1, 2].flatMap((i) => [1, -1].map((s) => box(0.08, height, 0.08, i * 1.05, 0.19 + height / 2, s * (width / 2 + 0.04)))),
    ]),
    "white",
  );
  addRound(model, "white", (sides) => vessel(1.1, 3.9, y, sides).translate(-0.55, 0, 0));
  model.add(merge([saddle(1.1, y, 0.22, -1.75), saddle(1.1, y, 0.22, 0.65)]), "black");
  addManhole(model, -1.3, y + 1.1);
  addRound(model, "steel", (sides) => merge([drum(0.07, 0.7, "y", 0.4, y + 1.35, 0, sides), drum(0.14, 0.12, "y", 0.4, y + 1.74, 0, sides)]));
  model.add(merge([box(0.62, 1.5, 0.72, 2.45, 0.97, 0.5), box(0.7, 0.1, 0.8, 2.45, 1.76, 0.5)]), "yellow");
  model.add(box(0.44, 0.34, 0.03, 2.45, 1.38, 0.88), "dark");
  const hose = (radial: number) =>
    new TubeGeometry(
      new CatmullRomCurve3([v(2.78, 1.45, 0.6), v(3.0, 1.2, 0.75), v(2.98, 0.62, 0.95), v(2.8, 0.5, 1.02), v(2.72, 0.95, 0.98), v(2.62, 1.1, 0.92)]),
      24,
      0.04,
      radial,
    );
  model.add(hose(8), "black", { outline: hose(3) });
}

/** Cisterna de agua: tanque chico sobre patín, con válvula de salida y escalera. */
function buildWaterCistern(model: Model) {
  const y = 1.42;
  model.add(
    merge([box(4.6, 0.24, 0.2, 0, 0.12, 0.72), box(4.6, 0.24, 0.2, 0, 0.12, -0.72), box(0.2, 0.2, 1.4, -2.1, 0.12, 0), box(0.2, 0.2, 1.4, 2.1, 0.12, 0)]),
    "black",
  );
  addRound(model, "white", (sides) => vessel(0.98, 3.3, y, sides));
  model.add(merge([saddle(0.98, y, 0.24, -1.05), saddle(0.98, y, 0.24, 1.05)]), "black");
  addManhole(model, 0, y + 0.98);
  addRound(model, "steel", (sides) =>
    merge([drum(0.11, 0.7, "x", 2.15, 0.82, 0, sides), flange(0.22, "x", 2.18, 0.82, 0, sides), flange(0.22, "x", 2.5, 0.82, 0, sides)]),
  );
  model.add(merge([tube(v(2.34, 0.82, 0), v(2.34, 1.14, 0), 0.03), box(0.05, 0.05, 0.44, 2.34, 1.15, 0.12)]), "blue");
  addLadder(model, -0.6, 1.2, y + 1.15, 1);
}

/** Tanque de agua de 3 m de diámetro sobre cunas. */
function buildWaterTank(model: Model) {
  const y = 1.92;
  addRound(model, "white", (sides) => vessel(1.5, 8.2, y, sides));
  addRound(model, "steel", (sides) => merge([-2.7, 0, 2.7].map((x) => drum(1.525, 0.09, "x", x, y, 0, sides))));
  model.add(merge([saddle(1.5, y, 0.1, -2.9), saddle(1.5, y, 0.1, 0), saddle(1.5, y, 0.1, 2.9)]), "black");
  model.add(merge([box(8.4, 0.12, 0.3, 0, 0.06, 1.1), box(8.4, 0.12, 0.3, 0, 0.06, -1.1)]), "black");
  addManhole(model, -1.5, y + 1.5);
  addManhole(model, 1.9, y + 1.5);
  addRound(model, "steel", (sides) =>
    merge([drum(0.16, 0.7, "x", 4.7, 0.95, 0.25, sides), flange(0.32, "x", 5.05, 0.95, 0.25, sides)]),
  );
  model.add(drum(0.16, 0.02, "x", 5.11, 0.95, 0.25), "dark", { outline: [] });
  addLadder(model, 0.35, 1.75, y + 1.6, 1);
  const top = y + 1.52;
  model.addFence(v(-0.5, top, 0.75), v(1.2, top, 0.75), 2, [0, 0, 0], 0, 0.95);
  model.addFence(v(-0.5, top, -0.75), v(1.2, top, -0.75), 2, [0, 0, 0], 0, 0.95);
  model.add(box(1.9, 0.06, 1.6, 0.35, top - 0.02, 0), "dark");
}

/** Tablero antiexplosivo: cajas fundidas con tapas abulonadas sobre bastidor. */
function buildPanel(model: Model) {
  const cabinet = (w: number, h: number, x: number, y: number) => {
    const face = 0.42;
    model.add(merge([box(w, h, 0.62, x, y, 0), box(w + 0.16, h + 0.16, 0.09, x, y, 0.24)]), "steel");
    const cover = [box(w + 0.16, h + 0.16, 0.08, x, y, 0.33)];
    const columns = Math.round(w / 0.24);
    const rows = Math.round(h / 0.24);
    for (let i = 0; i <= columns; i++) {
      for (const s of [1, -1]) cover.push(drum(0.035, 0.06, "z", x - w / 2 + (i * w) / columns, y + s * (h / 2 + 0.03), face - 0.03, 6));
    }
    for (let i = 1; i < rows; i++) {
      for (const s of [1, -1]) cover.push(drum(0.035, 0.06, "z", x + s * (w / 2 + 0.03), y - h / 2 + (i * h) / rows, face - 0.03, 6));
    }
    model.add(merge(cover), "white");
  };
  const post = (x: number) => box(0.12, 3.5, 0.12, x, 1.75, -0.4);
  model.add(
    merge([post(-1.25), post(1.25), box(2.62, 0.12, 0.12, 0, 3.44, -0.4), box(2.62, 0.12, 0.12, 0, 1.1, -0.4), box(0.14, 0.1, 1.3, -1.25, 0.05, -0.1), box(0.14, 0.1, 1.3, 1.25, 0.05, -0.1)]),
    "black",
  );
  cabinet(2.1, 1.3, 0, 2.55);
  cabinet(0.92, 0.68, -0.6, 1.36);
  cabinet(0.92, 0.68, 0.6, 1.36);
  addRound(model, "dark", (sides) => merge([drum(0.2, 0.12, "z", 0.55, 2.6, 0.43, sides), box(0.09, 0.42, 0.09, 0.55, 2.6, 0.53)]));
  model.add(box(0.78, 0.46, 0.03, -0.42, 2.68, 0.385), "dark");
  addRound(model, "yellow", (sides) => merge([drum(0.1, 0.14, "z", -0.82, 1.36, 0.42, sides), drum(0.1, 0.14, "z", 0.6, 1.36, 0.42, sides)]));
  addRound(model, "blue", (sides) => drum(0.1, 0.14, "z", -0.4, 1.36, 0.42, sides));
  const conduits: [number, number][] = [[-0.85, 0.98], [-0.45, 0.98], [0.4, 0.98], [0.8, 0.98]];
  addRound(model, "steel", (sides) =>
    merge(conduits.flatMap(([x, top]) => [drum(0.07, top - 0.1, "y", x, (top + 0.1) / 2, 0, sides), drum(0.12, 0.14, "y", x, top - 0.05, 0, sides)])),
  );
}

/** Perfil doble T a lo largo de un eje. */
function iBeam(length: number, axis: Axis, x: number, y: number, z: number, size = 0.24) {
  const web = axis === "y" ? new BoxGeometry(size * 0.18, length, size) : new BoxGeometry(length, size, size * 0.18);
  const flanges = [1, -1].map((s) =>
    axis === "y"
      ? new BoxGeometry(size, length, size * 0.16).translate(0, 0, (s * size) / 2)
      : new BoxGeometry(length, size * 0.16, size).translate(0, (s * size) / 2, 0),
  );
  const beam = merge([web, ...flanges]);
  if (axis === "z") beam.rotateY(Math.PI / 2);
  return beam.translate(x, y, z);
}

/** Plataforma de trabajo en altura: columnas, vigas, piso, escalera y barandas. */
function buildStructure(model: Model) {
  const [half, depth, deck] = [2.7, 1.5, 3.1];
  const corners = [-half, 0, half].flatMap((x) => [-depth, depth].map((z) => [x, z] as const));
  model.add(merge(corners.map(([x, z]) => iBeam(deck - 0.2, "y", x, deck / 2, z))), "white");
  model.add(merge(corners.map(([x, z]) => box(0.5, 0.06, 0.5, x, 0.03, z))), "black");
  model.add(
    merge([
      ...[-depth, depth].map((z) => iBeam(half * 2 + 0.3, "x", 0, deck, z)),
      ...[-half, -half / 2, 0, half / 2, half].map((x) => iBeam(depth * 2, "z", x, deck, 0, 0.2)),
    ]),
    "blue",
  );
  const brace = (x0: number, x1: number, z: number) => [
    tube(v(x0, 0.35, z), v(x1, deck - 0.35, z), 0.045, 6),
    tube(v(x0, deck - 0.35, z), v(x1, 0.35, z), 0.045, 6),
  ];
  model.add(merge([...brace(-half, 0, -depth), ...brace(0, half, -depth), ...brace(-half, 0, depth)]), "steel");
  model.add(box(half * 2 + 0.3, 0.06, depth * 2 + 0.3, 0, deck + 0.17, 0), "dark");

  const top = deck + 0.2;
  const foot = half + 2.6;
  const steps = 11;
  const pieces: BufferGeometry[] = [];
  for (let i = 1; i <= steps; i++) {
    const t = i / (steps + 1);
    pieces.push(box(0.28, 0.045, 0.9, foot + (half + 0.15 - foot) * t, top * t, 0.9));
  }
  const slope = Math.atan2(top, foot - half - 0.15);
  for (const z of [0.42, 1.38]) {
    pieces.push(
      new BoxGeometry(Math.hypot(top, foot - half - 0.15), 0.22, 0.05)
        .rotateZ(-slope)
        .translate((foot + half + 0.15) / 2, top / 2 + 0.07, z),
    );
  }
  model.add(merge(pieces), "white");
  for (const z of [0.42, 1.38]) model.addFence(v(foot - 0.15, 0.15, z), v(half + 0.15, top, z), 3, [0, 0, 0], 0);
  const edge = depth + 0.1;
  model.addFence(v(-half - 0.1, top, edge), v(half + 0.1, top, edge), 4, [0, 0, 0], 0);
  model.addFence(v(-half - 0.1, top, -edge), v(half + 0.1, top, -edge), 4, [0, 0, 0], 0);
  model.addFence(v(-half - 0.1, top, -edge), v(-half - 0.1, top, edge), 2, [0, 0, 0], 0);
  model.addFence(v(half + 0.1, top, -edge), v(half + 0.1, top, 0.42), 2, [0, 0, 0], 0);
}

/** Válvula mariposa con volante, sobre un caño que corre en x. */
function valve(x: number, y: number, z: number, radius: number, sides: number) {
  return merge([
    drum(radius * 1.35, 0.16, "x", x, y, z, sides),
    drum(radius * 0.25, radius * 2.4, "y", x, y + radius * 1.6, z, sides),
  ]);
}
const handwheel = (x: number, y: number, z: number, radius: number, sides: number) =>
  merge([
    new TorusGeometry(radius * 0.8, 0.035, sides === SOLID ? 8 : 3, sides).rotateX(Math.PI / 2).translate(x, y + radius * 2, z),
    box(radius * 1.5, 0.04, 0.05, x, y + radius * 2, z),
    box(0.05, 0.04, radius * 1.5, x, y + radius * 2, z),
  ]);

/** Codo de 90 grados entre dos direcciones, con centro de curvatura en `corner`. */
function elbow(a: Vector3, corner: Vector3, b: Vector3, radius: number, sides: number) {
  return new TubeGeometry(new CatmullRomCurve3([a, a.clone().lerp(corner, 0.55).lerp(b, 0.12), b.clone().lerp(corner, 0.55).lerp(a, 0.12), b]), sides === SOLID ? 16 : 3, radius, sides);
}

/** Skid: separador vertical, caños y tablero montados sobre un bastidor que se iza entero. */
function buildSkid(model: Model) {
  model.add(
    merge([
      ...[-1.15, 1.15].map((z) => iBeam(5.4, "x", 0, 0.16, z, 0.3)),
      ...[-2.55, -0.9, 0.9, 2.55].map((x) => iBeam(2.3, "z", x, 0.16, 0, 0.26)),
    ]),
    "black",
  );
  model.add(box(5.2, 0.05, 2.2, 0, 0.34, 0), "dark");
  addRound(model, "white", (sides) =>
    merge([
      drum(0.72, 2.3, "y", -1.45, 1.95, 0, sides),
      new SphereGeometry(0.72, sides, sides === SOLID ? 12 : 3, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.45, 1).translate(-1.45, 3.1, 0),
      drum(0.62, 0.5, "y", -1.45, 0.6, 0, sides),
    ]),
  );
  addRound(model, "steel", (sides) => merge([flange(0.3, "y", -1.45, 3.5, 0, sides), drum(0.16, 0.24, "y", -1.45, 3.4, 0, sides)]));
  addRound(model, "steel", (sides) =>
    merge([
      drum(0.17, 2.6, "x", 0.55, 1.05, 0.35, sides),
      flange(0.32, "x", -0.6, 1.05, 0.35, sides),
      flange(0.32, "x", 1.9, 1.05, 0.35, sides),
      drum(0.17, 1.9, "x", 0.2, 2.35, -0.2, sides),
      elbow(v(1.15, 2.35, -0.2), v(1.5, 2.35, -0.2), v(1.5, 2, -0.2), 0.17, sides),
      drum(0.17, 1.6, "y", 1.5, 1.2, -0.2, sides),
      flange(0.32, "y", 1.5, 1.95, -0.2, sides),
    ]),
  );
  addRound(model, "blue", (sides) => merge([valve(0.5, 1.05, 0.35, 0.2, sides), valve(0.4, 2.35, -0.2, 0.2, sides)]));
  addRound(model, "yellow", (sides) => merge([handwheel(0.5, 1.05, 0.35, 0.28, sides), handwheel(0.4, 2.35, -0.2, 0.28, sides)]));
  model.add(merge([box(0.12, 1.1, 0.12, 2.3, 0.9, -0.75), box(0.7, 0.8, 0.3, 2.3, 1.75, -0.75)]), "white");
  model.add(box(0.5, 0.34, 0.03, 2.3, 1.85, -0.585), "dark");
  const eye = (x: number, z: number) => new TorusGeometry(0.13, 0.045, 8, 16).translate(x, 0.46, z);
  model.add(merge([eye(-2.5, 1.15), eye(2.5, 1.15), eye(-2.5, -1.15), eye(2.5, -1.15)]), "yellow");
}

/** Manifold: dos colectores unidos por tres ramales con válvula. */
function buildPiping(model: Model) {
  const branches = [-1.7, 0, 1.7];
  const [low, high] = [0.95, 2.55];
  const radius = 0.26;
  model.add(
    merge(
      [-2.3, 2.3].flatMap((x) => [
        iBeam(high - 0.35, "y", x, (high - 0.35) / 2, 0, 0.2),
        box(0.6, 0.06, 1.3, x, 0.03, 0),
        box(0.24, 0.1, 0.9, x, high - 0.32, 0),
        box(0.24, 0.1, 0.9, x, low - 0.32, 0.45),
      ]),
    ),
    "black",
  );
  addRound(model, "white", (sides) => merge([drum(radius, 5.6, "x", 0, low, 0.62, sides), drum(radius, 5.6, "x", 0, high, -0.25, sides)]));
  addRound(model, "steel", (sides) =>
    merge(
      [-2.85, 2.85].flatMap((x) => [flange(0.47, "x", x, low, 0.62, sides), flange(0.47, "x", x, high, -0.25, sides)]),
    ),
  );
  addRound(model, "white", (sides) =>
    merge(
      branches.flatMap((x) => [
        drum(0.18, 0.9, "z", x, high, 0.2, sides),
        elbow(v(x, high, 0.42), v(x, high, 0.72), v(x, high - 0.3, 0.72), 0.18, sides),
        drum(0.18, high - low - 0.3, "y", x, (high + low - 0.3) / 2, 0.72, sides),
      ]),
    ),
  );
  addRound(model, "blue", (sides) =>
    merge(branches.flatMap((x) => [drum(0.33, 0.2, "y", x, 1.75, 0.72, sides), drum(0.06, 0.5, "z", x, 1.75, 1.15, sides)])),
  );
  addRound(model, "steel", (sides) => merge(branches.flatMap((x) => [1.6, 1.9].map((y) => flange(0.33, "y", x, y, 0.72, sides)))));
  addRound(model, "yellow", (sides) =>
    merge(
      branches.flatMap((x) => [
        new TorusGeometry(0.27, 0.035, sides === SOLID ? 8 : 3, sides).translate(x, 1.75, 1.42),
        box(0.5, 0.05, 0.04, x, 1.75, 1.42),
        box(0.05, 0.5, 0.04, x, 1.75, 1.42),
      ]),
    ),
  );
  model.add(merge([drum(0.25, 0.02, "x", 2.91, low, 0.62), drum(0.25, 0.02, "x", 2.91, high, -0.25)]), "dark", { outline: [] });
}

/** Módulo habitacional sobre patín: puerta, dos ventanas, escalón y equipo de aire. */
function buildModule(model: Model) {
  const [length, width, height] = [7.2, 2.7, 2.7];
  const floor = 0.42;
  const front = width / 2;
  const middle = floor + height / 2;
  const span = (count: number, size: number) => Array.from({ length: count + 1 }, (_, i) => -size / 2 + (i * size) / count);
  model.add(
    merge([
      ...[-0.95, 0.95].map((z) => iBeam(length + 0.7, "x", 0, 0.17, z, 0.32)),
      ...[-3.2, -1.1, 1.1, 3.2].map((x) => iBeam(1.9, "z", x, 0.17, 0, 0.26)),
      box(length + 0.06, 0.12, width + 0.06, 0, floor - 0.06, 0),
      box(length + 0.16, 0.16, width + 0.16, 0, floor + height + 0.04, 0),
    ]),
    "black",
  );
  model.add(box(length, height, width, 0, middle, 0), "white");
  model.add(
    merge([
      ...span(6, length - 0.1).map((x) => box(0.07, height, 0.05, x, middle, front + 0.01)),
      ...span(3, width - 0.1).map((z) => box(0.05, height, 0.07, length / 2 + 0.01, middle, z)),
    ]),
    "steel",
  );
  const windows = [0.55, 2.35];
  model.add(
    merge([box(1.02, 2.12, 0.07, -1.85, floor + 1.08, front + 0.03), ...windows.map((x) => box(1.24, 1, 0.07, x, floor + 1.6, front + 0.03))]),
    "blue",
  );
  model.add(box(0.86, 1.96, 0.05, -1.85, floor + 1.02, front + 0.07), "white");
  model.add(merge([box(0.46, 0.6, 0.04, -1.85, floor + 1.55, front + 0.09), ...windows.map((x) => box(1.06, 0.82, 0.05, x, floor + 1.6, front + 0.06))]), "dark");
  model.add(merge([box(1.1, 0.08, 0.42, -1.85, 0.32, front + 0.3), box(1.1, 0.08, 0.42, -1.85, 0.1, front + 0.68)]), "yellow");
  model.add(box(0.36, 0.66, 0.95, length / 2 + 0.2, floor + 1.95, 0), "steel");
}

const BUILDERS: Record<Exclude<EquipmentKind, "pileta-agitacion">, (model: Model) => void> = {
  "pileta-acumulacion": buildAccumulationTank,
  bomba: buildPump,
  "cisterna-gasoil": buildFuelCistern,
  "cisterna-agua": buildWaterCistern,
  tanque: buildWaterTank,
  tablero: buildPanel,
  estructura: buildStructure,
  skid: buildSkid,
  piping: buildPiping,
  modulo: buildModule,
};

export function buildEquipment(kind: EquipmentKind): Pick<Model, "parts" | "lines"> {
  if (kind === "pileta-agitacion") return buildTank();
  const model = new Model();
  BUILDERS[kind](model);
  return model;
}

/** Dónde va pintado el logo, en los equipos que lo llevan: centro, ancho y hacia dónde mira. */
export const EQUIPMENT_DECALS: Partial<Record<EquipmentKind, { at: Vector3; width: number; facing: "x" | "z" }>> = {
  "pileta-agitacion": { at: v(TANK.L / 2 + 0.075, TANK.Y0 + TANK.H - 0.56, TANK.W / 2 - 0.64), width: 1.02, facing: "x" },
  "pileta-acumulacion": { at: v(-1.6, 2.32, TANK.W / 2 + 0.012), width: 1.35, facing: "z" },
};
