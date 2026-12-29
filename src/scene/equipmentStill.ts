import { Box3, Group, Mesh, PlaneGeometry, Vector3 } from "three";
import { EQUIPMENT_DECALS, buildEquipment, type EquipmentKind } from "./equipmentModels";
import { createDecalTexture, createMaterials, decalMaterial } from "./materials";
import { createPlanLines } from "./plan";
import { createStage } from "./stage";

/** Radio al que se lleva cada equipo: así todos ocupan lo mismo en su imagen. */
const RADIUS = 5;
const AZIMUTH = (36 * Math.PI) / 180;
const ELEVATION = (13 * Math.PI) / 180;

/** Un equipo solo, en líneas o terminado, con el mismo encuadre en los dos casos. */
export async function drawEquipment(
  canvas: HTMLCanvasElement,
  kind: EquipmentKind,
  mode: "line" | "solid",
  width: number,
  height: number,
) {
  const stage = createStage(canvas, { compact: false, still: true });
  const { renderer, scene, camera } = stage;
  const model = buildEquipment(kind);
  const group = new Group();
  const bounds = new Box3();
  const materials = createMaterials();
  materials.setBlast(99);
  materials.setPaint(99);
  const decalImage = createDecalTexture(renderer.capabilities.getMaxAnisotropy());
  await decalImage.ready;

  const solid = new Group();
  for (const { geometry, center, material } of model.parts) {
    const mesh = new Mesh(geometry, materials.byKey[material]);
    mesh.position.copy(center);
    mesh.castShadow = mesh.receiveShadow = true;
    solid.add(mesh);
    geometry.computeBoundingBox();
    bounds.union(geometry.boundingBox!.clone().translate(center));
  }
  const paint = EQUIPMENT_DECALS[kind];
  if (paint) {
    const decal = new Mesh(new PlaneGeometry(paint.width, paint.width * 0.875), decalMaterial(decalImage.texture));
    if (paint.facing === "x") decal.rotation.y = Math.PI / 2;
    decal.position.copy(paint.at);
    solid.add(decal);
  }
  const lines = createPlanLines(model.lines);
  group.add(mode === "solid" ? solid : lines.object);

  const size = bounds.getSize(new Vector3());
  const scale = RADIUS / (size.length() / 2);
  group.scale.setScalar(scale);
  const middle = bounds.getCenter(new Vector3()).multiplyScalar(scale);
  group.position.set(-middle.x, 0, -middle.z);
  scene.add(group);

  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  camera.position.set(
    Math.sin(AZIMUTH) * Math.cos(ELEVATION),
    Math.sin(ELEVATION),
    Math.cos(AZIMUTH) * Math.cos(ELEVATION),
  );
  const distance = fitDistance(bounds, scale, middle, camera.position.clone(), camera.fov, camera.aspect);
  camera.position.multiplyScalar(distance).add(new Vector3(0, middle.y, 0));
  camera.lookAt(0, middle.y, 0);
  camera.updateMatrixWorld();

  stage.light(0, 0, RADIUS * 1.25);
  lines.update(0, 1, distance);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}

/** La menor distancia a la que las ocho esquinas del equipo entran en cuadro. */
function fitDistance(bounds: Box3, scale: number, middle: Vector3, view: Vector3, fov: number, aspect: number) {
  const right = new Vector3().crossVectors(new Vector3(0, 1, 0), view).normalize();
  const up = new Vector3().crossVectors(view, right).normalize();
  const tanY = Math.tan((fov * Math.PI) / 360) * 0.88;
  const tanX = tanY * aspect;
  let distance = 0;
  for (const x of [bounds.min.x, bounds.max.x]) {
    for (const y of [bounds.min.y, bounds.max.y]) {
      for (const z of [bounds.min.z, bounds.max.z]) {
        const corner = new Vector3(x, y, z).multiplyScalar(scale).sub(middle);
        const depth = corner.dot(view);
        distance = Math.max(
          distance,
          depth + Math.abs(corner.dot(right)) / tanX,
          depth + Math.abs(corner.dot(up)) / tanY,
        );
      }
    }
  }
  return distance;
}
