import type { Stage } from "./stage";

const MAX_DPR = 1.75;
const MAX_DPR_COMPACT = 2;
const SLOW_FRAME = 28;
const SLOW_WINDOW = 1500;

/** Lo que la página necesita de una escena para contar una historia con ella. */
export type StoryScene = {
  /** Lista para mostrarse: texturas y shaders preparados. */
  ready: Promise<void>;
  setProgress(p: number): void;
  setPointer(x: number, y: number): void;
  resize(width: number, height: number): void;
  start(): void;
  stop(): void;
  dispose(): void;
};

/** El motor de una escena: tamaño, puntero y un dibujo por cuadro. Si el equipo no llega, baja la resolución. */
export function createPlayer(
  { renderer, scene, camera, ...stage }: Stage,
  { compact, still = false }: { compact: boolean; still?: boolean },
  draw: (time: number) => void,
) {
  const size = { width: 1, height: 1 };
  const pointer = { x: 0, y: 0 };
  const eased = { x: 0, y: 0 };
  let maxDpr = compact ? MAX_DPR_COMPACT : MAX_DPR;
  let request = 0;
  let running = false;
  let disposed = false;
  let clock = 0;
  let previous = 0;
  let fps = 0;
  let slowSince = 0;
  let average = 16;
  let compiling: Promise<unknown> | null = null;

  function applySize() {
    renderer.setPixelRatio(still ? 1 : Math.min(window.devicePixelRatio, maxDpr));
    renderer.setSize(size.width, size.height, false);
    camera.aspect = size.width / size.height;
  }

  function watchSpeed(now: number, elapsed: number) {
    average += (elapsed - average) * 0.1;
    fps = 1000 / average;
    if (average < SLOW_FRAME || maxDpr === 1) slowSince = now;
    else if (now - slowSince > SLOW_WINDOW) {
      maxDpr = 1;
      applySize();
    }
  }

  function tick(now: number) {
    request = requestAnimationFrame(tick);
    const elapsed = now - previous;
    previous = now;
    // Una pausa larga es la pestaña en segundo plano, no un equipo lento.
    if (elapsed < 250) watchSpeed(now, elapsed);
    else slowSince = now;
    clock += Math.min(50, elapsed) / 1000;
    eased.x += (pointer.x - eased.x) * 0.05;
    eased.y += (pointer.y - eased.y) * 0.05;
    draw(clock);
  }

  /** Espera las texturas y prepara los shaders. */
  async function prepare(textures: Promise<unknown>) {
    await textures;
    if (disposed) return;
    compiling = renderer.compileAsync(scene, camera);
    await compiling;
    compiling = null;
  }

  return {
    size,
    /** El puntero, suavizado: respecto del centro, de -0.5 a 0.5. */
    pointer: eased,
    prepare,
    controls: {
      setPointer: (x: number, y: number) => void Object.assign(pointer, { x, y }),
      resize(width: number, height: number) {
        size.width = Math.max(1, width);
        size.height = Math.max(1, height);
        applySize();
      },
      start() {
        if (running || disposed) return;
        running = true;
        previous = slowSince = performance.now();
        request = requestAnimationFrame(tick);
      },
      stop() {
        running = false;
        cancelAnimationFrame(request);
      },
      renderOnce: () => draw(still ? 3 : clock),
      stats: () => ({ fps, triangles: renderer.info.render.triangles, geometries: renderer.info.memory.geometries }),
      dispose() {
        if (disposed) return;
        disposed = true;
        this.stop();
        // Mientras prepara los shaders, three los sigue consultando: se libera recién cuando termina.
        if (compiling) void compiling.finally(stage.dispose);
        else stage.dispose();
      },
    },
  };
}
