import { BoxGeometry, CylinderGeometry, Object3D, PlaneGeometry, Vector3, type BufferGeometry } from "three";
import { lerp } from "../lib/math";
import { Model, box, merge, seededRandom, tube, v, type Triple } from "./modelKit";

/** Medidas de la pileta en metros: largo, ancho, alto, altura del piso y cota del techo. */
export const TANK = { L: 9, W: 3.1, H: 2.7, Y0: 0.36, TOP: 0.36 + 2.7 + 0.07 } as const;
const { L, W, H, Y0, TOP } = TANK;

const PANELS = 9;
const FIRST_PANEL = 0.18;
const PANEL_STEP = 0.0068;
const PANEL_TIME = 0.042;

export type Weld = { at: number; x: number; z: number };

export function addSkids(model: Model) {
  const z = W / 2 + 0.02;
  const x = L / 2 + 0.5;
  const pipe = (a: Vector3, b: Vector3) =>
    merge([
      tube(a, b, 0.19, 16),
      tube(a, a.clone().lerp(b, 0.045), 0.27, 16),
      tube(b.clone().lerp(a, 0.045), b, 0.27, 16),
    ]);
  const skids: [Vector3, Vector3, Triple, number][] = [
    [v(-x - 0.2, 0.27, z), v(x + 0.2, 0.27, z), [0, 0, 7], 0.12],
    [v(-x - 0.2, 0.27, -z), v(x + 0.2, 0.27, -z), [0, 0, -7], 0.128],
    [v(x - 0.15, 0.27, z), v(x - 0.15, 0.27, -z), [6, 0, 0], 0.14],
    [v(-x + 0.15, 0.27, z), v(-x + 0.15, 0.27, -z), [-6, 0, 0], 0.146],
  ];
  for (const [a, b, from, start] of skids) {
    model.add(pipe(a, b), "black", { from, time: [start, start + 0.035], outline: tube(a, b, 0.19, 8) });
  }
}

function addShell(model: Model): Weld[] {
  const random = seededRandom();
  const welds: Weld[] = [];
  const width = L / PANELS;
  const panel = (geometry: BufferGeometry, from: Triple, spin: Triple, x: number, z: number) => {
    const start = FIRST_PANEL + welds.length * PANEL_STEP;
    model.add(geometry, "body", { from, spin, time: [start, start + PANEL_TIME] });
    welds.push({ at: start + PANEL_TIME, x, z });
  };

  model.add(box(L, 0.08, W, 0, Y0, 0), "body", { from: [0, 5, 0], time: [0.155, 0.19] });

  for (let i = 0; i < PANELS; i++) {
    for (const s of [1, -1]) {
      const x = -L / 2 + width * (i + 0.5);
      panel(
        merge([
          box(width - 0.012, H, 0.05, x, Y0 + H / 2, (s * W) / 2),
          box(0.07, H, 0.07, x - width / 2 + 0.035, Y0 + H / 2, s * (W / 2 + 0.05)),
        ]),
        [random() * 1.5 - 0.7, 1 + random() * 2.5, s * (5 + random() * 3)],
        [s * (0.5 + random() * 0.6), (random() - 0.5) * 0.9, (random() - 0.5) * 0.5],
        x - width / 2,
        s * (W / 2 + 0.1),
      );
    }
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const z = (1 - i) * (W / 3);
      const pieces = [box(0.05, H, W / 3 - 0.012, (s * L) / 2, Y0 + H / 2, z)];
      if (i) pieces.push(box(0.05, H, 0.05, s * (L / 2 + 0.03), Y0 + H / 2, z + W / 6));
      panel(
        merge(pieces),
        [s * (5 + random() * 3), 1 + random() * 2, 0],
        [0, (random() - 0.5) * 0.8, -s * 0.7],
        s * (L / 2 + 0.1),
        z + W / 6,
      );
    }
  }
  for (let i = 0; i < 3; i++) {
    const roof = box(L / 3 + (i === 1 ? 0 : 0.09), 0.07, W + 0.2, -L / 3 + (i * L) / 3 + (i - 1) * 0.045, Y0 + H + 0.035, 0);
    model.add(roof, "body", {
      from: [0, 5 + i, 0],
      spin: [0, 0, (i - 1) * 0.25],
      time: [0.355 + i * 0.01, 0.395 + i * 0.01],
    });
  }
  return welds;
}

function addFlanges(model: Model) {
  const x = L / 2 + 0.06;
  const y = Y0 + 0.52;
  const centers = [-W / 2 + 0.5, -W / 2 + 1.3];
  const disc = (radius: number, depth: number, dx: number, z: number, sides = 28) =>
    new CylinderGeometry(radius, radius, depth, sides).rotateZ(Math.PI / 2).translate(x + dx, y, z);
  const rings = () => centers.flatMap((z) => [disc(0.35, 0.1, 0.12, z), disc(0.23, 0.18, 0.17, z)]);
  const bolts = centers.flatMap((z) =>
    Array.from({ length: 8 }, (_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return disc(0.03, 0.05, 0.19, 0, 6).translate(0, Math.cos(a) * 0.29, z + Math.sin(a) * 0.29);
    }),
  );
  model.add(box(0.12, 0.86, 1.62, x, y, -W / 2 + 0.92), "white", { from: [4, 0, 0], time: [0.59, 0.625] });
  model.add(merge([...rings(), ...bolts]), "steel", {
    from: [5, 0, 0],
    spin: [2, 0, 0],
    time: [0.6, 0.64],
    outline: merge(rings()),
  });
  model.add(merge(centers.map((z) => disc(0.15, 0.02, 0.265, z, 24))), "dark", { from: [5, 0, 0], time: [0.6, 0.64] });
}

export function addStairs(model: Model) {
  const x0 = L / 2 + 0.2;
  const x1 = L / 2 + 0.92;
  const middle = (x0 + x1) / 2;
  const foot = v(0, 0.3, W / 2 + 0.25);
  const head = v(0, TOP, -W / 2 + 0.62);
  const rise = head.y - foot.y;
  const run = foot.z - head.z;
  const steps = 10;
  const pieces: BufferGeometry[] = [];
  for (let i = 1; i <= steps; i++) {
    pieces.push(
      box(x1 - x0, 0.045, 0.27, middle, foot.y + rise * (i / steps) - 0.05, foot.z - run * ((i - 0.35) / steps)),
    );
  }
  for (const x of [x0, x1]) {
    pieces.push(
      new BoxGeometry(0.05, 0.24, Math.hypot(rise, run))
        .rotateX(Math.atan2(rise, run))
        .translate(x, (foot.y + head.y) / 2 - 0.08, (foot.z + head.z) / 2),
    );
  }
  pieces.push(
    box(x1 - x0 + 0.12, 0.07, 1.12, middle, TOP - 0.035, -W / 2 + 0.08),
    box(0.06, 0.55, 0.06, x1, TOP - 0.32, -W / 2 + 0.05),
    box(0.06, 0.55, 0.06, x0, TOP - 0.32, -W / 2 - 0.42),
  );
  model.add(merge(pieces), "white", { from: [6, 1.5, 0], spin: [0, -0.5, 0], time: [0.612, 0.655] });

  const along = (x: number, t: number) => v(x, lerp(foot.y, head.y, t), lerp(foot.z, head.z, t));
  model.addFence(along(x1, 0.04), along(x1, 1), 3, [5, 2, 0], 0.645);
  model.addFence(along(x0, 0.04), along(x0, 1), 3, [5, 2, 0], 0.651);
  model.addFence(v(x1, TOP, -W / 2 + 0.62), v(x1, TOP, -W / 2 - 0.44), 1, [4, 3, -2], 0.66);
  model.addFence(v(x1, TOP, -W / 2 - 0.44), v(x0, TOP, -W / 2 - 0.44), 1, [2, 3, -4], 0.666);
}

export function addRoofFences(model: Model) {
  const x = L / 2 - 0.02;
  const z = W / 2 + 0.02;
  model.addFence(v(-x, TOP, z), v(x, TOP, z), 6, [0, 5, 3], 0.672);
  model.addFence(v(x, TOP, -z), v(-x, TOP, -z), 6, [0, 5, -3], 0.68);
  model.addFence(v(-x, TOP, -z), v(-x, TOP, z), 2, [-4, 4, 0], 0.688);
  model.addFence(v(x, TOP, z), v(x, TOP, -W / 2 + 0.75), 2, [4, 4, 0], 0.694);
}

/** Motorreductor vertical apoyado en `y`. */
export function gearmotor(x: number, y: number) {
  const drum = (top: number, bottom: number, height: number, dy: number, sides = 20) =>
    new CylinderGeometry(top, bottom, height, sides).translate(x, y + dy, 0);
  const solid: BufferGeometry[] = [
    drum(0.46, 0.46, 0.08, 0.04),
    drum(0.36, 0.44, 0.16, 0.16),
    drum(0.3, 0.3, 0.8, 0.62),
    drum(0.35, 0.35, 0.1, 1.02),
    drum(0.2, 0.35, 0.12, 1.13),
  ];
  for (let i = 0; i < 22; i++) {
    solid.push(
      new BoxGeometry(0.05, 0.62, 0.02)
        .translate(0.32, 0, 0)
        .rotateY((i / 22) * Math.PI * 2)
        .translate(x, y + 0.64, 0),
    );
  }
  for (const s of [1, -1]) {
    solid.push(
      new CylinderGeometry(0.17, 0.17, 0.34, 18).rotateX(Math.PI / 2).translate(x, y + 0.42, s * 0.42),
      new CylinderGeometry(0.2, 0.2, 0.06, 18).rotateX(Math.PI / 2).translate(x, y + 0.42, s * 0.58),
    );
  }
  const outline = [
    drum(0.46, 0.46, 0.08, 0.04, 12),
    drum(0.32, 0.32, 0.9, 0.62, 10),
    drum(0.2, 0.35, 0.16, 1.13, 10),
    box(0.3, 0.3, 1.2, x, y + 0.42, 0),
  ];
  return { solid: merge(solid), outline: merge(outline) };
}

function addMotors(model: Model) {
  [-2.7, 0, 2.7].forEach((x, i) => {
    const { solid, outline } = gearmotor(x, TOP);
    const start = 0.635 + i * 0.014;
    model.add(solid, "blue", { from: [0, 7, 0], spin: [0, 2.4, 0], time: [start, start + 0.045], outline });
  });
}

function addLamps(model: Model): Vector3[] {
  const lamps: [base: Vector3, aim: Vector3, start: number][] = [
    [v(-L / 2 + 0.02, TOP, W / 2 + 0.02), v(0.25, -0.5, 1), 0.725],
    [v(L / 2 + 0.92, TOP, -W / 2 - 0.44), v(1, -0.55, 0.55), 0.735],
  ];
  return lamps.map(([base, aim, start]) => {
    const top = base.clone().add(v(0, 1.95, 0));
    const head = new Object3D();
    head.position.copy(top).add(v(0, 0.16, 0));
    head.lookAt(head.position.clone().add(aim));
    head.updateMatrix();
    const housing = () => new BoxGeometry(0.56, 0.38, 0.12).applyMatrix4(head.matrix);
    const time: [number, number] = [start, start + 0.035];
    model.add(merge([tube(base, top, 0.03), housing()]), "black", {
      from: [0, 4, 0],
      time,
      outline: merge([housing(), box(0.001, 1.95, 0.001, base.x, base.y + 0.97, base.z)]),
    });
    model.add(new PlaneGeometry(0.48, 0.3).translate(0, 0, 0.065).applyMatrix4(head.matrix), "lamp", {
      from: [0, 4, 0],
      time,
      outline: [],
    });
    return head.position.clone().addScaledVector(aim.clone().normalize(), 0.15);
  });
}

export function buildTank() {
  const model = new Model();
  addSkids(model);
  const welds = addShell(model);
  addFlanges(model);
  addStairs(model);
  addRoofFences(model);
  addMotors(model);
  const lamps = addLamps(model);
  const decal = new PlaneGeometry(1.02, 0.89).rotateY(Math.PI / 2).translate(L / 2 + 0.075, Y0 + H - 0.56, W / 2 - 0.64);
  return { parts: model.parts, lines: model.lines, welds, lamps, decal };
}
