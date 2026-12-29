import { Mesh, MeshStandardMaterial, PlaneGeometry, ShadowMaterial, type Material } from "three";
import { createDecalTexture, createMaterials, createSignTexture, decalMaterial } from "./materials";
import { PLANT_MOMENTS, PLATE, buildPlant, type PlantMaterial, type PlantMoment } from "./plant";
import { createStage } from "./stage";

const DEGREES = Math.PI / 180;
/** Hasta dónde llega la sombra: la placa entera, vista en diagonal. */
const REACH = 54;

/** Desde dónde se mira, y cuánto se corre el encuadre en fracción del ancho y del alto. */
export type PlantView = { azimuth: number; elevation: number; distance: number; x?: number; y?: number; z?: number; shiftX?: number; shiftY?: number };

/** La planta de Rolcka en maqueta, como estaba en un momento de su historia. */
export async function drawPlant(canvas: HTMLCanvasElement, until: PlantMoment, view: PlantView, width: number, height: number) {
  const stage = createStage(canvas, { compact: false, still: true });
  const { renderer, scene, camera, floor, sun } = stage;
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const decal = createDecalTexture(anisotropy);
  const sign = createSignTexture(anisotropy);
  await Promise.all([decal.ready, sign.ready]);

  const matte = (color: string, roughness = 0.75) => new MeshStandardMaterial({ color, roughness });
  const materials: Record<PlantMaterial, Material> = {
    ...createMaterials().byKey,
    slab: matte("#ffffff", 0.9),
    edge: matte("#061866", 0.6),
    grid: matte("#c3cde0", 0.9),
    concrete: matte("#d5dae3", 0.9),
    frame: matte("#8f9aad", 0.5),
    panel: matte("#f6f7fa", 0.8),
    roofBlue: matte("#0a2280", 0.6),
    roofRed: matte("#ab0f05", 0.65),
    sign: new MeshStandardMaterial({ map: sign.texture, roughness: 0.6 }),
    decal: decalMaterial(decal.texture),
  };

  const plant = buildPlant();
  const moments = PLANT_MOMENTS.slice(0, PLANT_MOMENTS.indexOf(until) + 1);
  for (const { material, geometry, copies = [[0, 0]] } of [plant.base, ...moments.map((moment) => plant[moment])].flat()) {
    for (const [x, z] of copies) {
      const mesh = new Mesh(geometry, materials[material]);
      mesh.position.set(x, 0, z);
      mesh.castShadow = material !== "grid" && material !== "sign";
      mesh.receiveShadow = true;
      scene.add(mesh);
    }
  }
  // Sobre blanco puro la sombra no se distingue: va en una capa aparte, apenas por encima.
  const shade = new Mesh(
    new PlaneGeometry(PLATE.width, PLATE.depth).rotateX(-Math.PI / 2).translate(0, 0.045, 0),
    new ShadowMaterial({ color: "#0b1a4a", opacity: 0.36 }),
  );
  shade.receiveShadow = true;
  scene.add(shade);
  // La placa apoya sobre una mesa invisible, que solo recibe su sombra.
  floor.position.y = -2.62;

  stage.light(0, 1, REACH);
  // Sol de costado: cada cosa tira su sombra hacia la derecha y se despega de la placa.
  sun.position.set(-40, 54, 26);
  sun.shadow.mapSize.setScalar(4096);
  scene.environmentIntensity = 0.5;

  const { distance, x = 0, y = 0, z = 0, shiftX = 0, shiftY = 0 } = view;
  const azimuth = view.azimuth * DEGREES;
  const elevation = view.elevation * DEGREES;
  renderer.setPixelRatio(1);
  renderer.setSize(width, height, false);
  camera.near = 8;
  camera.aspect = width / height;
  camera.position.set(
    x + Math.sin(azimuth) * Math.cos(elevation) * distance,
    y + Math.sin(elevation) * distance,
    z + Math.cos(azimuth) * Math.cos(elevation) * distance,
  );
  camera.lookAt(x, y, z);
  camera.setViewOffset(width, height, shiftX * width, shiftY * height, width, height);
  renderer.shadowMap.needsUpdate = true;
  renderer.render(scene, camera);
}
