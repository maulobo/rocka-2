// Solo de desarrollo: dibuja un cuadro para los tests y para generar las imágenes fijas (`pnpm stills`).
import "@fontsource-variable/archivo/wdth.css";
import { LOGO_ACCENT, LOGO_BASE, LOGO_BLUE, LOGO_RED } from "./data/logo";
import type { EquipmentKind } from "./scene/equipmentModels";
import { drawEquipment } from "./scene/equipmentStill";
import type { PlantMoment } from "./scene/plant";
import { drawPlant } from "./scene/plantStill";
import { createTankScene } from "./scene/TankScene";
import { isCompact } from "./story/script";

const PLANO = "#1c2028";
const NOCHE = "#061866";

const params = new URLSearchParams(location.search);
const width = Number(params.get("w") ?? 1440);
const height = Number(params.get("h") ?? 900);
const equipment = params.get("equipment") as EquipmentKind | null;
const progress = Number(params.get("p") ?? 0);
const plant = params.get("plant") as PlantMoment | null;

const canvas = document.createElement("canvas");
canvas.style.width = `${width}px`;
canvas.style.height = `${height}px`;

async function drawStory() {
  const scene = createTankScene(canvas, {
    compact: isCompact(width, height),
    still: true,
    onLost: () => {},
    pose: params.has("center") ? { shiftX: 0, shiftY: 0.02, distance: 20.5 / Math.min(1, width / height / 1.7) } : undefined,
  });
  scene.resize(width, height);
  scene.setProgress(progress);
  await scene.ready;
  scene.renderOnce();
}

/** Copia el cuadro a un canvas común, con fondo si corresponde. Las líneas se engrosan un píxel para que resistan achicarse. */
function flatten(): HTMLCanvasElement {
  const flat = Object.assign(document.createElement("canvas"), { width, height });
  const c = flat.getContext("2d")!;
  if (!equipment && !plant) {
    c.fillStyle = progress > 0.9 ? NOCHE : PLANO;
    c.fillRect(0, 0, width, height);
  }
  c.drawImage(canvas, 0, 0, width, height);
  if (params.get("mode") === "line") {
    c.drawImage(canvas, 1, 0, width, height);
    c.drawImage(canvas, 0, 1, width, height);
  }
  if (params.has("logo")) {
    // La misma pestaña blanca que en el sitio.
    c.fillStyle = "#fff";
    c.fill(new Path2D("M0 32H560L640 155H0Z"));
    c.save();
    c.translate(64, 60);
    c.scale(0.115, 0.115);
    c.fillStyle = LOGO_BLUE;
    c.fill(new Path2D(LOGO_BASE));
    c.fillStyle = LOGO_RED;
    c.fill(new Path2D(LOGO_ACCENT));
    c.restore();
    c.fillStyle = PLANO;
    c.font = '760 76px "Archivo Variable"';
    c.fontStretch = "expanded";
    c.letterSpacing = "-1.5px";
    c.fillText("ROLCKA", 176, 121);
  }
  return flat;
}

declare global {
  interface Window {
    exportStill(type: string, quality: number): string;
  }
}
window.exportStill = (type, quality) => flatten().toDataURL(type, quality);

async function run() {
  document.body.append(canvas);
  if (equipment) await drawEquipment(canvas, equipment, params.get("mode") === "line" ? "line" : "solid", width, height);
  else if (plant) {
    const at = (name: string, otherwise: number) => Number(params.get(name) ?? otherwise);
    const view = { azimuth: at("a", 34), elevation: at("e", 27), distance: at("d", 136), x: at("x", 0), y: at("y", 0), z: at("z", 0), shiftX: at("sx", 0), shiftY: at("sy", 0) };
    await drawPlant(canvas, plant, view, width, height);
  }
  else await drawStory();
  document.body.dataset.ready = "1";
}

if (!params.has("idle")) run();
