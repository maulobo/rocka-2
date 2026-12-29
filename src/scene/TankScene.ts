import { Mesh, SpotLight } from "three";
import { easeOut, lerp, range, smooth } from "../lib/math";
import { isCompact } from "../story/script";
import { cameraAt, lampsAt, nightAt, type Pose } from "../story/timeline";
import { createEffects } from "./effects";
import { createFleet } from "./fleet";
import { createDecalTexture, createMaterials, decalMaterial } from "./materials";
import { createGrid, createPlanLines } from "./plan";
import { createPlayer } from "./player";
import { createStage, type StageOptions } from "./stage";
import { buildTank } from "./tank";

const DEGREES = Math.PI / 180;

type Options = StageOptions & {
  onLost: () => void;
  /** Encuadre propio, para imágenes que no son de la historia. */
  pose?: Partial<Pose>;
};

export function createTankScene(canvas: HTMLCanvasElement, options: Options) {
  const { still = false } = options;
  const stage = createStage(canvas, options);
  const { renderer, scene, camera } = stage;

  const tank = buildTank();
  const materials = createMaterials();
  const parts = tank.parts.map((part) => {
    const mesh = new Mesh(part.geometry, materials.byKey[part.material]);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
    return { ...part, mesh };
  });

  const decalImage = createDecalTexture(renderer.capabilities.getMaxAnisotropy());
  const ownDecal = decalMaterial(decalImage.texture);
  const decal = new Mesh(tank.decal, ownDecal);
  const plan = createPlanLines(tank.lines);
  const grid = createGrid();
  const effects = createEffects(tank.welds);
  const fleet = createFleet(tank, materials.byKey, decalMaterial(decalImage.texture));
  scene.add(decal, plan.object, grid.object, effects.group, fleet.group);

  const spots = [
    { at: tank.lamps[0], aim: [-2, 0, 12] },
    { at: tank.lamps[1], aim: [16, 0, 5] },
  ].map(({ at, aim }) => {
    const spot = new SpotLight(0xffd9a0, 0, 46, 0.95, 0.8, 1.1);
    spot.position.copy(at);
    spot.target.position.set(aim[0], aim[1], aim[2]);
    scene.add(spot, spot.target);
    return spot;
  });

  let progress = 0;
  let shadowFor = -1;
  const { size, pointer, prepare, controls } = createPlayer(stage, options, draw);

  function placeParts(p: number) {
    for (const { mesh, center, from, spin, start, end } of parts) {
      const t = range(p, start, end);
      mesh.visible = t > 0;
      if (!mesh.visible) continue;
      const away = 1 - easeOut(t);
      mesh.position.copy(center).addScaledVector(from, away);
      mesh.rotation.set(spin.x * away, spin.y * away, spin.z * away);
    }
  }

  function placeCamera(p: number, time: number) {
    const { width, height } = size;
    const pose = { ...cameraAt(p, width / height, isCompact(width, height)), ...options.pose };
    let { azimuth, elevation } = pose;
    if (!still) {
      azimuth += pointer.x * 7 + Math.sin(time * 0.22) * 1.6;
      elevation += pointer.y * 3;
    }
    const a = azimuth * DEGREES;
    const e = Math.max(1.5, elevation) * DEGREES;
    const { distance, targetY } = pose;
    camera.position.set(
      Math.sin(a) * Math.cos(e) * distance,
      targetY + Math.sin(e) * distance,
      Math.cos(a) * Math.cos(e) * distance,
    );
    camera.lookAt(0, targetY, 0);
    camera.setViewOffset(width, height, pose.shiftX * width, pose.shiftY * height, width, height);
    return distance;
  }

  function draw(time: number) {
    const p = progress;
    const night = nightAt(p);
    const wide = smooth(range(p, 0.79, 0.86));

    placeParts(p);
    const { blast, paint } = effects.fronts(p);
    materials.setBlast(blast);
    materials.setPaint(paint);
    ownDecal.opacity = range(p, 0.558, 0.575);
    decal.visible = ownDecal.opacity > 0;
    fleet.update(p);

    stage.light(night, wide);
    const lamps = lampsAt(p);
    materials.byKey.lamp.emissiveIntensity = lamps * 4;
    for (const spot of spots) spot.intensity = lamps * lerp(40, 110, night);

    const distance = placeCamera(p, time);
    plan.update(p, still ? 1 : smooth(range(time, 0.35, 2.95)), distance);
    grid.setReach(lerp(26, 95, wide));
    effects.update(p, time, renderer.domElement.height / (2 * Math.tan((camera.fov * DEGREES) / 2)));

    // Las sombras solo cambian cuando se mueve algo, no cuando se balancea la cámara.
    if (shadowFor !== p) {
      renderer.shadowMap.needsUpdate = true;
      shadowFor = p;
    }
    renderer.render(scene, camera);
  }

  return {
    ...controls,
    ready: prepare(decalImage.ready),
    setProgress: (p: number) => void (progress = p),
  };
}
