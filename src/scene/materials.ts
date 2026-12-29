import { CanvasTexture, MeshStandardMaterial, SRGBColorSpace, type Texture } from "three";
import { LOGO_ACCENT, LOGO_BASE, LOGO_BLUE, LOGO_RED } from "../data/logo";
import type { MaterialKey } from "./modelKit";

const FAR = -99;

const NOISE = /* glsl */ `
  varying vec3 vPlace; uniform float uBlast, uPaint;
  float h3(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.72)))*43758.54);}
  float n3(vec3 p){vec3 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);
    return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),k.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),k.x),k.y),
               mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),k.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),k.x),k.y),k.z);}
  float fbm(vec3 p){return n3(p)*.55+n3(p*2.3)*.28+n3(p*5.1)*.17;}
`;

/** Chapa que pasa de óxido a metal arenado y a pintura, según dos frentes que avanzan en x. */
function plateMaterial() {
  const fronts = { uBlast: { value: FAR }, uPaint: { value: FAR } };
  const material = new MeshStandardMaterial({ color: 0xe9eae6, roughness: 0.4 });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, fronts);
    shader.vertexShader =
      "varying vec3 vPlace;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvPlace=(modelMatrix*vec4(transformed,1.)).xyz;",
      );
    shader.fragmentShader =
      NOISE +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          /* glsl */ `#include <color_fragment>
          float na=fbm(vPlace*2.2), nb=fbm(vPlace*vec3(1.2,7.,1.2)+9.);
          float blasted=smoothstep(-.1,.1,uBlast-(vPlace.x+(na-.5)*1.7));
          float painted=smoothstep(-.03,.03,uPaint-(vPlace.x+(nb-.5)*.7));
          float grain=fbm(vPlace*11.); float stain=smoothstep(.46,.78,na*.62+grain*.46);
          vec3 rust=mix(vec3(.105,.09,.088),vec3(.27,.12,.062),stain)*(.78+.44*grain);
          vec3 metal=vec3(.50,.52,.54)*(.86+.28*fbm(vPlace*17.));
          diffuseColor.rgb=mix(mix(rust,metal,blasted),diffuseColor.rgb,painted);`,
        )
        .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.72,.46,blasted),roughness,painted);")
        .replace("#include <metalnessmap_fragment>", "float metalnessFactor=mix(mix(.35,.75,blasted),0.,painted);");
  };
  return { material, fronts };
}

export function createMaterials() {
  const standard = (color: number, roughness: number, metalness = 0) =>
    new MeshStandardMaterial({ color, roughness, metalness });
  const plate = plateMaterial();
  const byKey: Record<MaterialKey, MeshStandardMaterial> = {
    body: plate.material,
    white: standard(0xe9eae6, 0.42),
    steel: standard(0xa9afb3, 0.35, 0.8),
    black: standard(0x141414, 0.5, 0.2),
    yellow: standard(0xffb800, 0.4),
    blue: standard(0x1565ad, 0.38, 0.1),
    dark: standard(0x222426, 0.7, 0.3),
    lamp: new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffe2ae, emissiveIntensity: 0, roughness: 0.3 }),
  };
  return {
    byKey,
    setBlast: (x: number | null) => void (plate.fronts.uBlast.value = x ?? FAR),
    setPaint: (x: number | null) => void (plate.fronts.uPaint.value = x ?? FAR),
  };
}

type Paint = (c: CanvasRenderingContext2D) => void;

/** Una textura pintada con la letra de la marca. Se vuelve a pintar cuando llega la tipografía. */
function brandTexture(width: number, height: number, anisotropy: number, paint: Paint) {
  const canvas = Object.assign(document.createElement("canvas"), { width, height });
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  const draw = () => {
    const c = canvas.getContext("2d")!;
    c.clearRect(0, 0, width, height);
    paint(c);
    texture.needsUpdate = true;
  };
  draw();
  const ready = document.fonts.load('800 190px "Archivo Variable"', "ROLCKA").then(draw, () => {});
  return { texture: texture as Texture, ready };
}

function paintSymbol(c: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = LOGO_BLUE;
  c.fill(new Path2D(LOGO_BASE));
  c.fillStyle = LOGO_RED;
  c.fill(new Path2D(LOGO_ACCENT));
  c.restore();
}

/** ROLCKA a un ancho exacto. Safari no ensancha la letra en canvas: se estira hasta la misma medida. */
function paintName(c: CanvasRenderingContext2D, center: number, baseline: number, width: number, height: number) {
  c.save();
  c.fillStyle = "#111";
  c.font = `800 ${height}px "Archivo Variable", sans-serif`;
  if ("fontStretch" in c) c.fontStretch = "expanded";
  c.textAlign = "center";
  c.translate(center, baseline);
  c.scale(width / c.measureText("ROLCKA").width, 1);
  c.fillText("ROLCKA", 0, 0);
  c.restore();
}

/** Logo pintado sobre los equipos: isotipo azul y rojo con el nombre abajo. */
export const createDecalTexture = (anisotropy: number) =>
  brandTexture(1024, 896, anisotropy, (c) => {
    paintSymbol(c, 112, 30, 1);
    paintName(c, 512, 800, 960, 190);
  });

/** Cartel del frente del taller: el logo en una línea, sobre blanco. */
export const createSignTexture = (anisotropy: number) =>
  brandTexture(1024, 256, anisotropy, (c) => {
    c.fillStyle = "#fff";
    c.fillRect(0, 0, 1024, 256);
    paintSymbol(c, 60, 62, 0.235);
    paintName(c, 620, 181, 680, 146);
  });

export function decalMaterial(map: Texture) {
  return new MeshStandardMaterial({ map, transparent: true, roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -2 });
}

/** Degradado radial para halos y charcos de luz. */
export function radialTexture(stops: [at: number, color: string][]): Texture {
  const canvas = Object.assign(document.createElement("canvas"), { width: 128, height: 128 });
  const c = canvas.getContext("2d")!;
  const gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [at, color] of stops) gradient.addColorStop(at, color);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 128, 128);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
