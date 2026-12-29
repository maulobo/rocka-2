import {
  Color,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  ShadowMaterial,
  WebGLRenderer,
  type Material,
  type Object3D,
  type Texture,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { lerp } from "../lib/math";

export type StageOptions = {
  compact: boolean;
  /** Para sacar imágenes: conserva el dibujo en el canvas y no anima nada por su cuenta. */
  still?: boolean;
  onLost?: () => void;
};

const DAY = new Color("#ffffff");
const NIGHT = new Color("#4f66b8");

/** Render, cámara, luces y piso con sombra. Fondo transparente: el color lo pone el CSS. */
export function createStage(canvas: HTMLCanvasElement, { compact, still = false, onLost }: StageOptions) {
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: still,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 0.5, 900);

  const generator = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  room.dispose();
  generator.dispose();
  scene.environment = environment.texture;

  const sky = new HemisphereLight("#ffffff", "#59616e", 1.05);
  const sun = new DirectionalLight("#ffffff", 2.1);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(compact ? 1024 : 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  const fill = new DirectionalLight("#ffe0b4", 0.75);
  fill.position.set(8, 5, 10);
  const floor = new Mesh(new PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new ShadowMaterial({ color: "#05070b" }));
  floor.receiveShadow = true;
  floor.position.y = -0.005;
  scene.add(sky, sun, sun.target, fill, floor);

  const handleLost = (event: Event) => {
    event.preventDefault();
    onLost?.();
  };
  canvas.addEventListener("webglcontextlost", handleLost);

  const shadowCamera = sun.shadow.camera;
  shadowCamera.near = 1;
  shadowCamera.far = 160;

  return {
    renderer,
    scene,
    camera,
    floor,
    sun,
    /** `night`: 0 día, 1 noche. `wide`: 0 una pileta, 1 la flota entera. */
    light(night: number, wide: number, reach = lerp(8.5, 34, wide)) {
      if (shadowCamera.right !== reach) {
        Object.assign(shadowCamera, { left: -reach, right: reach, top: reach, bottom: -reach });
        shadowCamera.updateProjectionMatrix();
      }
      sun.position.set(5, 14, 9).multiplyScalar(lerp(1.6, 4, wide));
      sun.intensity = 2.1 * (1 - night * 0.93);
      fill.intensity = 0.75 * (1 - night * 0.12);
      sky.intensity = 1.05 * (1 - night * 0.35);
      sky.color.lerpColors(DAY, NIGHT, night);
      scene.environmentIntensity = 0.55 * (1 - night * 0.5);
      floor.material.opacity = 0.42 * (1 - night * 0.6);
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", handleLost);
      disposeTree(scene);
      environment.dispose();
      sun.shadow.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type Stage = ReturnType<typeof createStage>;

function disposeTree(root: Object3D) {
  const textures = new Set<Texture>();
  root.traverse((object) => {
    const { geometry, material } = object as Partial<Mesh>;
    geometry?.dispose();
    for (const m of ([material].flat().filter(Boolean) as Material[])) {
      const { map } = m as { map?: Texture | null };
      if (map) textures.add(map);
      m.dispose();
    }
    if ("isInstancedMesh" in object) (object as unknown as { dispose(): void }).dispose();
  });
  for (const texture of textures) texture.dispose();
}
