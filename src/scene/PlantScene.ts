import {
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Plane,
  PlaneGeometry,
  ShadowMaterial,
  Vector3,
  type Material,
} from "three";
import { isCompact } from "../story/script";
import { placeAt, plantPose } from "../story/plant";
import { createDecalTexture, createMaterials, createSignTexture, decalMaterial } from "./materials";
import { PLATE, buildPlant, type PlantMaterial, type PlantPiece } from "./plant";
import { createPlayer } from "./player";
import { createStage, type StageOptions } from "./stage";

const DEGREES = Math.PI / 180;
/** Hasta dónde llega la sombra: la placa entera, vista en diagonal. */
const REACH = 54;

/** La planta de Rolcka en maqueta, que crece con el avance de la historia. */
export function createPlantScene(canvas: HTMLCanvasElement, options: StageOptions) {
  const { still = false } = options;
  const stage = createStage(canvas, options);
  const { renderer, scene, camera, floor, sun } = stage;
  const { base, pieces, tank, tankPieces } = buildPlant();
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const decal = createDecalTexture(anisotropy);
  const sign = createSignTexture(anisotropy);

  const matte = (color: string, roughness = 0.75) => new MeshStandardMaterial({ color, roughness });
  const surface: Record<string, Material> = { slab: matte("#ffffff", 0.9), edge: matte("#061866", 0.6), grid: matte("#c3cde0", 0.9) };
  const materials: Record<Exclude<PlantMaterial, "slab" | "edge" | "grid">, Material> = {
    ...createMaterials().byKey,
    concrete: matte("#d5dae3", 0.9),
    frame: matte("#8f9aad", 0.5),
    panel: matte("#f6f7fa", 0.8),
    roofBlue: matte("#0a2280", 0.6),
    roofRed: matte("#ab0f05", 0.65),
    sign: new MeshStandardMaterial({ map: sign.texture, roughness: 0.6 }),
  };
  const painted = decalMaterial(decal.texture);
  // Lo que se guarda bajo la placa, o sale de ella, no se ve de ese lado.
  const ground = [new Plane(new Vector3(0, 1, 0), 0)];
  renderer.localClippingEnabled = true;
  for (const material of [...Object.values(materials), painted]) Object.assign(material, { clippingPlanes: ground, clipShadows: true });

  const addLayers = (parent: Group, layers: PlantPiece["layers"]) => {
    for (const { material, geometry } of layers) {
      const mesh = new Mesh(geometry, surface[material] ?? materials[material as keyof typeof materials]);
      mesh.castShadow = material !== "grid" && material !== "sign";
      mesh.receiveShadow = true;
      parent.add(mesh);
    }
  };
  const plate = new Group();
  addLayers(plate, base);
  // Sobre blanco puro la sombra no se distingue: va en una capa aparte, apenas por encima.
  const shade = new Mesh(
    new PlaneGeometry(PLATE.width, PLATE.depth).rotateX(-Math.PI / 2).translate(0, 0.045, 0),
    new ShadowMaterial({ color: "#0b1a4a", opacity: 0.36 }),
  );
  shade.receiveShadow = true;
  plate.add(shade);
  scene.add(plate);
  camera.near = 8;
  // La placa apoya sobre una mesa invisible, que solo recibe su sombra.
  floor.position.y = -2.62;

  const groups = pieces.map((piece) => {
    const group = new Group();
    addLayers(group, piece.layers);
    scene.add(group);
    return { group, piece };
  });

  const tanks = [
    ...tank.layers.map(({ material, geometry }) => new InstancedMesh(geometry, materials[material], tankPieces.length)),
    new InstancedMesh(tank.decal, painted, tankPieces.length),
  ];
  for (const mesh of tanks) {
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }

  let progress = 0;
  let placedFor = -1;
  const { size, pointer, prepare, controls } = createPlayer(stage, options, draw);
  stage.light(0, 1, REACH);
  // Sol de costado: cada cosa tira su sombra hacia la derecha y se despega de la placa.
  sun.position.set(-40, 54, 26);
  scene.environmentIntensity = 0.5;

  const matrix = new Matrix4();
  function place(p: number) {
    for (const { group, piece } of groups) {
      const { visible, y } = placeAt(p, piece);
      group.visible = visible;
      group.position.y = y;
    }
    tankPieces.forEach((piece, i) => {
      const { visible, y } = placeAt(p, piece);
      if (visible) matrix.makeTranslation(piece.x, y, piece.z);
      else matrix.makeScale(0, 0, 0);
      for (const mesh of tanks) mesh.setMatrixAt(i, matrix);
    });
    for (const mesh of tanks) mesh.instanceMatrix.needsUpdate = true;
  }

  function draw(time: number) {
    if (placedFor !== progress) {
      place(progress);
      placedFor = progress;
      renderer.shadowMap.needsUpdate = true;
    }
    const { width, height } = size;
    const { distance, x, y, z, shiftX, shiftY, ...pose } = plantPose(progress, width / height, isCompact(width, height));
    const sway = still ? 0 : Math.sin(time * 0.2) * 1.2;
    const azimuth = (pose.azimuth + pointer.x * 9 + sway) * DEGREES;
    const elevation = Math.max(4, pose.elevation + pointer.y * 5) * DEGREES;
    camera.position.set(
      x + Math.sin(azimuth) * Math.cos(elevation) * distance,
      y + Math.sin(elevation) * distance,
      z + Math.cos(azimuth) * Math.cos(elevation) * distance,
    );
    camera.lookAt(x, y, z);
    camera.setViewOffset(width, height, shiftX * width, shiftY * height, width, height);
    renderer.render(scene, camera);
  }

  return {
    ...controls,
    ready: prepare(Promise.all([decal.ready, sign.ready])),
    setProgress: (p: number) => void (progress = p),
  };
}
