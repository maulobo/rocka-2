import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  Points,
  PointsMaterial,
  Vector3,
  type Material,
} from "three";
import { easeOut } from "../lib/math";
import { FLEET_SIZE, fleetDrop, lampsAt, nightAt } from "../story/timeline";
import { radialTexture } from "./materials";
import { mergeByMaterial, type MaterialKey } from "./modelKit";
import { TANK, type buildTank } from "./tank";

const OTHERS = FLEET_SIZE - 1;
const LAMPS = 2;
const HIDDEN_Y = -500;

/** Lugares de las otras 16, de la más cercana a la más lejana. */
function fleetSlots(): Vector3[] {
  const slots: Vector3[] = [];
  for (const [x, count] of [[14.2, 5], [0, 7], [-14.2, 5]]) {
    for (let i = 0; i < count; i++) {
      const z = (i - (count - 1) / 2) * 5.9;
      if (x || z) slots.push(new Vector3(x, 0, z));
    }
  }
  return slots.sort((a, b) => a.length() - b.length());
}

/** Las 16 piletas que completan la entrega y las luces de las 17. */
export function createFleet(
  tank: ReturnType<typeof buildTank>,
  materials: Record<MaterialKey, Material>,
  decal: Material,
) {
  const group = new Group();
  const slots = fleetSlots();

  // Las que llegan ya vienen pintadas.
  const finished = tank.parts.map((part) => (part.material === "body" ? { ...part, material: "white" as const } : part));
  const meshes = [...mergeByMaterial(finished)].map(([key, geometry]) => new InstancedMesh(geometry, materials[key], OTHERS));
  meshes.push(new InstancedMesh(tank.decal.clone(), decal, OTHERS));
  for (const mesh of meshes) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    mesh.visible = false;
  }

  const halo = new Float32Array(FLEET_SIZE * LAMPS * 3).fill(HIDDEN_Y);
  tank.lamps.forEach((lamp, j) => lamp.toArray(halo, j * 3));
  const haloMaterial = new PointsMaterial({
    map: radialTexture([
      [0, "rgba(255,245,220,1)"],
      [0.12, "rgba(255,226,170,.75)"],
      [0.4, "rgba(255,190,110,.16)"],
      [1, "rgba(255,180,90,0)"],
    ]),
    size: 3.4,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    opacity: 0,
  });
  const halos = new Points(new BufferGeometry().setAttribute("position", new BufferAttribute(halo, 3)), haloMaterial);
  halos.frustumCulled = false;

  const falloff = Array.from({ length: 13 }, (_, i): [number, string] => {
    const x = i / 12;
    return [x, `rgba(255,206,140,${(0.62 * Math.cos((x * Math.PI) / 2) ** 2).toFixed(3)})`];
  });
  const poolMaterial = new MeshBasicMaterial({
    map: radialTexture(falloff),
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    opacity: 0,
  });
  const pools = new InstancedMesh(new PlaneGeometry(1, 1).rotateX(-Math.PI / 2), poolMaterial, FLEET_SIZE * LAMPS);
  pools.frustumCulled = false;
  pools.position.y = 0.01;

  group.add(...meshes, halos, pools);

  const matrix = new Matrix4();
  const setPools = (tankIndex: number, x: number, z: number, lit: boolean) => {
    matrix.makeScale(lit ? 21 : 0, 1, lit ? 15 : 0).setPosition(x - 1.5, 0, z + 5);
    pools.setMatrixAt(tankIndex * LAMPS, matrix);
    matrix.makeScale(lit ? 17 : 0, 1, lit ? 17 : 0).setPosition(x + TANK.L / 2 + 4, 0, z - 0.5);
    pools.setMatrixAt(tankIndex * LAMPS + 1, matrix);
  };
  setPools(0, 0, 0, true);

  let last = -1;
  function place(p: number) {
    const key = Math.min(1, Math.max(0, (p - 0.8) / 0.15));
    if (key === last) return;
    last = key;
    let any = false;
    slots.forEach((slot, i) => {
      const t = fleetDrop(p, i);
      any ||= t > 0;
      matrix.makeTranslation(slot.x, (1 - easeOut(t)) * 9, slot.z);
      if (t <= 0) matrix.makeScale(0, 0, 0);
      for (const mesh of meshes) mesh.setMatrixAt(i, matrix);
      setPools(i + 1, slot.x, slot.z, t >= 1);
      tank.lamps.forEach((lamp, j) => {
        halo.set([slot.x + lamp.x, t >= 1 ? lamp.y : HIDDEN_Y, slot.z + lamp.z], ((i + 1) * LAMPS + j) * 3);
      });
    });
    for (const mesh of meshes) {
      mesh.visible = any;
      mesh.instanceMatrix.needsUpdate = true;
    }
    pools.instanceMatrix.needsUpdate = true;
    halos.geometry.attributes.position.needsUpdate = true;
  }

  return {
    group,
    update(p: number) {
      place(p);
      const lamps = lampsAt(p);
      halos.visible = pools.visible = lamps > 0;
      haloMaterial.opacity = lamps;
      poolMaterial.opacity = lamps * (0.12 + 0.5 * nightAt(p)) * 0.8;
    },
  };
}
