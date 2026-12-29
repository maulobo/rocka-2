import { BufferAttribute, BufferGeometry, Color, Group, PointLight, Points, ShaderMaterial, Vector3 } from "three";
import { lerp, range } from "../lib/math";
import { seededRandom } from "./modelKit";
import { TANK, type Weld } from "./tank";

const { L, W, H, Y0 } = TANK;

function particles(count: number, move: string, from: string, to: string) {
  const random = seededRandom(23);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute("seed", new BufferAttribute(Float32Array.from({ length: count * 4 }, random), 4));
  const uniforms = {
    uTime: { value: 0 },
    uOrigin: { value: new Vector3() },
    uAmount: { value: 0 },
    uScale: { value: 1 },
    uFrom: { value: new Color(from) },
    uTo: { value: new Color(to) },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec4 seed; uniform float uTime, uScale, uAmount; uniform vec3 uOrigin; varying float vLife;
      void main(){ vec3 p; float size; ${move}
        vec4 m=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*m; gl_PointSize=max(size*uScale/-m.z, 1.5); }`,
    fragmentShader: /* glsl */ `
      uniform float uAmount; uniform vec3 uFrom, uTo; varying float vLife;
      void main(){ float a=smoothstep(.5,.1,length(gl_PointCoord-.5))*(1.-vLife)*uAmount; if(a<.01) discard;
        gl_FragColor=vec4(mix(uFrom,uTo,vLife),a);
        #include <colorspace_fragment>
      }`,
  });
  const object = new Points(geometry, material);
  object.frustumCulled = false;
  return { object, uniforms };
}

const SPARKS = /* glsl */ `
  float life=fract(uTime*(.9+seed.x*.9)+seed.y); vLife=life; float turn=seed.z*6.283, lift=seed.w*2.2-.5;
  p=uOrigin+vec3(cos(turn)*cos(lift),sin(lift),sin(turn)*cos(lift))*life*(1.4+seed.x*3.);
  p.y=max(p.y-4.2*life*life,.03+seed.x*.05); size=(.07+.09*seed.w)*(1.15-life);`;
const FLASH = /* glsl */ `vLife=0.; p=uOrigin; size=.55+.35*sin(uTime*61.)*sin(uTime*23.);`;
const SAND = /* glsl */ `
  float life=fract(uTime*(.35+seed.x*.5)+seed.y); vLife=life; float side=seed.z<.42?1.:(seed.z<.84?-1.:0.); p=uOrigin;
  p.x+=(seed.w-.5)*.8+life*1.6; p.y+=seed.x*2.9+.3+life*.5-life*life*1.1;
  p.z=side==0.?(seed.w-.5)*3.2:side*(1.6+life*(.3+1.3*seed.w)); if(side==0.) p.y=3.2+life*(.1+1.3*fract(seed.x*7.3));
  size=.05+.34*life*seed.x;`;

const SAND_COLOR = new Color("#f2d3a6");
const SAND_FADE = new Color("#d8a877");
const PAINT_COLOR = new Color("#ffffff");

/** Soldadura, arenado y rociado de pintura. */
export function createEffects(welds: Weld[]) {
  const group = new Group();
  const sparks = particles(340, SPARKS, "#fff7da", "#ff9a28");
  const flash = particles(1, FLASH, "#fff9e9", "#ffe6bd");
  const sand = particles(900, SAND, "#ffffff", "#ffffff");
  const glow = new PointLight(0xffb060, 0, 12, 1.6);
  group.add(sparks.object, flash.object, sand.object, glow);

  // Solo se suelda del lado que mira a la cámara: atrás no se vería.
  const visible = welds.filter((w) => w.z > W / 2);
  const lastWeld = welds[welds.length - 1].at + 0.011;

  return {
    group,
    /** Dónde van los frentes de arenado y pintura, o null si todavía no arrancaron. */
    fronts(p: number) {
      return {
        blast: p < 0.42 ? null : lerp(-L / 2 - 1.4, L / 2 + 1.6, range(p, 0.42, 0.5)),
        paint: p < 0.485 ? null : lerp(-L / 2 - 1.2, L / 2 + 1.4, range(p, 0.485, 0.57)),
      };
    },
    update(p: number, time: number, pointScale: number) {
      const welding = p > visible[0].at && p < lastWeld;
      if (welding) {
        let i = 0;
        while (i < visible.length - 1 && p > visible[i + 1].at) i++;
        const { at, x, z } = visible[i];
        const y = Y0 + 0.15 + (H - 0.3) * range(p, at, visible[i + 1]?.at ?? lastWeld);
        sparks.uniforms.uOrigin.value.set(x, y, z);
        flash.uniforms.uOrigin.value.set(x, y, z);
        glow.position.set(x * 1.04, y, z * 1.35);
      }
      glow.intensity = welding ? 26 + 22 * Math.sin(time * 57) * Math.sin(time * 31) : 0;

      const { blast, paint } = this.fronts(p);
      const blasting = range(p, 0.42, 0.43) * (1 - range(p, 0.49, 0.505));
      const painting = range(p, 0.49, 0.5) * (1 - range(p, 0.56, 0.572));
      const isSand = blasting >= painting;
      sand.uniforms.uFrom.value.copy(isSand ? SAND_COLOR : PAINT_COLOR);
      sand.uniforms.uTo.value.copy(isSand ? SAND_FADE : PAINT_COLOR);
      sand.uniforms.uOrigin.value.set(((isSand ? blast : paint) ?? 0) - 0.4, 0, 0);

      const amounts = [
        [sparks, welding ? 1 : 0],
        [flash, welding ? 1 : 0],
        [sand, Math.max(blasting, painting) * 0.5],
      ] as const;
      for (const [{ object, uniforms }, amount] of amounts) {
        object.visible = amount > 0.01;
        uniforms.uAmount.value = amount;
        uniforms.uTime.value = time;
        uniforms.uScale.value = pointScale;
      }
    },
  };
}
