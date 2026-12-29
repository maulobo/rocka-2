import {
  BoxGeometry,
  BufferGeometry,
  CylinderGeometry,
  EdgesGeometry,
  Quaternion,
  SphereGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type MaterialKey = "body" | "white" | "steel" | "black" | "yellow" | "blue" | "dark" | "lamp";
export type Triple = [number, number, number];

export type TankPart = {
  /** Centrada en el origen; `center` dice dónde va una vez montada. */
  geometry: BufferGeometry;
  material: MaterialKey;
  center: Vector3;
  /** Desde dónde llega y con qué giro, relativo a su lugar. */
  from: Vector3;
  spin: Vector3;
  start: number;
  end: number;
};

/** Una línea del plano. Se borra cuando la pieza que dibuja queda montada (`until`). */
export type PlanLine = { a: Vector3; b: Vector3; until: number };

type PartOptions = {
  from?: Triple;
  spin?: Triple;
  /** Entrada y montaje dentro de la historia. Sin historia no hace falta. */
  time?: [start: number, end: number];
  /** Geometría simplificada para el plano, o pares de puntos. Por defecto, los bordes de la pieza. */
  outline?: BufferGeometry | Vector3[];
};

export const v = (x: number, y: number, z: number) => new Vector3(x, y, z);

const plain = (g: BufferGeometry) => {
  const flat = g.index ? g.toNonIndexed() : g;
  flat.deleteAttribute("uv");
  return flat;
};

export const merge = (list: BufferGeometry[]): BufferGeometry => mergeGeometries(list.map(plain));

export const box = (w: number, h: number, d: number, x: number, y: number, z: number): BufferGeometry =>
  new BoxGeometry(w, h, d).translate(x, y, z);

export function tube(a: Vector3, b: Vector3, radius: number, sides = 8): BufferGeometry {
  const along = b.clone().sub(a);
  const length = along.length();
  const turn = new Quaternion().setFromUnitVectors(v(0, 1, 0), along.normalize());
  return new CylinderGeometry(radius, radius, length, sides)
    .applyQuaternion(turn)
    .translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
}

/** Baranda recta con parantes verticales. */
export function fence(a: Vector3, b: Vector3, bays: number, height = 1.05) {
  const solid: BufferGeometry[] = [];
  const outline: Vector3[] = [];
  for (const y of [height, height * 0.52]) {
    const p = a.clone().add(v(0, y, 0));
    const q = b.clone().add(v(0, y, 0));
    solid.push(tube(p, q, 0.034, 6));
    outline.push(p, q);
  }
  for (let i = 0; i <= bays; i++) {
    const p = a.clone().lerp(b, i / bays);
    const q = p.clone().add(v(0, height, 0));
    solid.push(tube(p, q, 0.034, 6), new SphereGeometry(0.036, 6, 4).translate(q.x, q.y, q.z));
    outline.push(p, q);
  }
  return { solid: merge(solid), outline };
}

/** Las piezas ya montadas, unidas por material: un equipo terminado en pocos dibujos. */
export function mergeByMaterial(parts: readonly Pick<TankPart, "geometry" | "material" | "center">[]): Map<MaterialKey, BufferGeometry> {
  const lists = new Map<MaterialKey, BufferGeometry[]>();
  for (const { geometry, center, material } of parts) {
    const placed = geometry.clone().translate(center.x, center.y, center.z);
    lists.set(material, [...(lists.get(material) ?? []), placed]);
  }
  return new Map([...lists].map(([material, list]) => [material, merge(list)]));
}

/** Azar con semilla fija: todas las visitas ven lo mismo. */
export function seededRandom(seed = 7) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

export class Model {
  readonly parts: TankPart[] = [];
  readonly lines: PlanLine[] = [];

  add(source: BufferGeometry, material: MaterialKey, { from = [0, 0, 0], spin = [0, 0, 0], time = [0, 1], outline }: PartOptions = {}) {
    const geometry = plain(source);
    this.draw(outline ?? geometry, time[1]);
    geometry.computeBoundingBox();
    const center = geometry.boundingBox!.getCenter(new Vector3());
    geometry.translate(-center.x, -center.y, -center.z);
    this.parts.push({ geometry, material, center, from: v(...from), spin: v(...spin), start: time[0], end: time[1] });
  }

  addFence(a: Vector3, b: Vector3, bays: number, from: Triple, start: number, height?: number) {
    const { solid, outline } = fence(a, b, bays, height);
    this.add(solid, "yellow", { from, time: [start, start + 0.04], outline });
  }

  private draw(outline: BufferGeometry | Vector3[], until: number) {
    const points = Array.isArray(outline) ? outline : edgePoints(outline);
    for (let i = 0; i < points.length; i += 2) this.lines.push({ a: points[i], b: points[i + 1], until });
  }
}

function edgePoints(geometry: BufferGeometry): Vector3[] {
  const edges = new EdgesGeometry(geometry, 22);
  const position = edges.attributes.position;
  const points = Array.from({ length: position.count }, (_, i) => new Vector3().fromBufferAttribute(position, i));
  edges.dispose();
  return points;
}
