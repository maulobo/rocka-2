import { BufferGeometry, Color, Float32BufferAttribute, LineSegments, Mesh, PlaneGeometry, ShaderMaterial } from "three";
import { seededRandom, type PlanLine } from "./modelKit";

/** El dibujo técnico: líneas que se trazan solas y se borran cuando su pieza queda montada. */
export function createPlanLines(lines: PlanLine[], color = "#ffffff") {
  const random = seededRandom(11);
  const position: number[] = [];
  const end: number[] = [];
  const delay: number[] = [];
  const until: number[] = [];
  const xs = lines.map((l) => l.a.x);
  const min = Math.min(...xs);
  const span = Math.max(...xs) - min || 1;
  for (const { a, b, until: last } of lines) {
    const d = ((a.x - min) / span) * 0.72 + random() * 0.28;
    position.push(a.x, a.y, a.z, b.x, b.y, b.z);
    end.push(0, 1);
    delay.push(d, d);
    until.push(last, last);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(position, 3));
  geometry.setAttribute("aEnd", new Float32BufferAttribute(end, 1));
  geometry.setAttribute("aDelay", new Float32BufferAttribute(delay, 1));
  geometry.setAttribute("aUntil", new Float32BufferAttribute(until, 1));
  const uniforms = {
    uDraw: { value: 0 },
    uProgress: { value: 0 },
    uColor: { value: new Color(color) },
    uNear: { value: 14 },
    uFar: { value: 26 },
  };
  const material = new ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute float aEnd, aDelay, aUntil; varying float vEnd, vDelay, vUntil, vDepth;
      void main(){ vEnd=aEnd; vDelay=aDelay; vUntil=aUntil; vec4 m=modelViewMatrix*vec4(position,1.); vDepth=-m.z; gl_Position=projectionMatrix*m; }`,
    fragmentShader: /* glsl */ `
      varying float vEnd, vDelay, vUntil, vDepth; uniform float uDraw, uProgress, uNear, uFar; uniform vec3 uColor;
      void main(){
        float drawn=clamp((uDraw*1.3-vDelay)/.3,0.,1.);
        if(vEnd>drawn||drawn<=0.) discard;
        float alpha=(1.-smoothstep(vUntil-.008,vUntil+.012,uProgress))*mix(1.,.32,smoothstep(uNear,uFar,vDepth));
        if(alpha<.01) discard;
        gl_FragColor=vec4(uColor,alpha);
        #include <colorspace_fragment>
      }`,
  });
  const object = new LineSegments(geometry, material);
  object.frustumCulled = false;
  return {
    object,
    update(progress: number, drawn: number, distance: number) {
      uniforms.uProgress.value = progress;
      uniforms.uDraw.value = drawn;
      uniforms.uNear.value = distance - 5;
      uniforms.uFar.value = distance + 7;
    },
  };
}

/** Cuadrícula del piso, que se pierde a la distancia. */
export function createGrid() {
  const uniforms = { uReach: { value: 26 } };
  const object = new Mesh(
    new PlaneGeometry(260, 260).rotateX(-Math.PI / 2),
    new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: /* glsl */ `varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
      fragmentShader: /* glsl */ `
        varying vec3 w; uniform float uReach;
        float cell(float s){ vec2 c=w.xz/s, a=abs(fract(c-.5)-.5)/fwidth(c); return 1.-min(min(a.x,a.y),1.); }
        void main(){ float alpha=(cell(1.)*.13+cell(5.)*.26)*(1.-smoothstep(uReach*.35,uReach*1.15,length(w.xz))); gl_FragColor=vec4(1.,1.,1.,alpha); }`,
    }),
  );
  object.position.y = -0.02;
  return { object, setReach: (reach: number) => void (uniforms.uReach.value = reach) };
}
