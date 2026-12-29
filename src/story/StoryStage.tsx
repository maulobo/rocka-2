import { useEffect, useRef, useState, type ComponentType, type Ref } from "react";
import { range } from "../lib/math";
import { revealed } from "../lib/loader";
import { pageSettled, prefersReducedMotion } from "../lib/motion";
import { lower, raise } from "../lib/rise";
import { isSmooth } from "../lib/smoothScroll";
import { watchVisible } from "../lib/watchVisible";
import type { StoryScene } from "../scene/player";
import StoryStills, { type Resume } from "./StoryStills";
import { isCompact, opacityIn, stepIn, type Step } from "./script";

/** Qué tan rápido alcanza la escena al scroll. Más alto, más pegada. Con Lenis el scroll ya viene suavizado. */
const followRate = () => (isSmooth() ? 14 : 7);

export type StoryTextProps<Id extends string> = { id: Id; ref?: Ref<HTMLDivElement>; className?: string };

type LoadScene = (canvas: HTMLCanvasElement, options: { compact: boolean; onLost: () => void }) => Promise<StoryScene>;

export type StoryProps<Id extends string> = {
  label: string;
  steps: readonly Step<Id>[];
  /** El texto de un paso. Lo comparten la historia animada y la de imágenes fijas. */
  Text: ComponentType<StoryTextProps<Id>>;
  /** Trae la escena 3D: se descarga aparte, después de pintar el título. */
  load: LoadScene;
  /** La cifra que se escribe en el elemento `data-count` del texto, mientras se avanza. */
  count: (p: number) => number;
  /** Lo que cambia en la página con cada avance, además de los textos y la cifra. */
  onShow?: (p: number, stage: HTMLElement) => void;
  /** El largo de la historia. */
  className: string;
  /** El fondo detrás del dibujo, animado y en cada imagen fija. */
  background: { animated: string; still: (id: Id) => string };
};

/** Desde qué opacidad sube el título de un paso: antes de eso no se lo vería moverse. */
const LEGIBLE = 0.4;

/** Una historia que avanza con el scroll: animada en 3D, o en imágenes si no se puede o no conviene. */
export default function StoryStage<Id extends string>(props: StoryProps<Id>) {
  const [stills, setStills] = useState<{ resume: Resume<Id> } | null>(() =>
    prefersReducedMotion() ? { resume: null } : null,
  );
  if (stills) return <StoryStills {...props} resume={stills.resume} />;
  return <AnimatedStory {...props} onFail={(resume) => setStills({ resume })} />;
}

type AnimatedProps<Id extends string> = StoryProps<Id> & { onFail: (resume: Resume<Id>) => void };

function AnimatedStory<Id extends string>(props: AnimatedProps<Id>) {
  const { label, steps, Text, className, background } = props;
  const [ready, setReady] = useState(false);
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const texts = useRef<Partial<Record<Id, HTMLElement | null>>>({});
  const initial = useRef(props);

  useEffect(() => {
    const { steps, count, load, onShow, onFail } = initial.current;
    const track = section.current!;
    const canvasHost = host.current!;
    // Copias fijas: al salir de la página React vacía las refs antes de frenar el último cuadro.
    const stageElement = stage.current!;
    const textElements = steps.map(({ id }) => ({ id, element: texts.current[id]! }));
    const countElement = stageElement.querySelector("[data-count]")!;
    let scene: StoryScene | null = null;
    let cancelled = false;
    let visible = true;
    let request = 0;
    let progress = -1;
    let previous = 0;
    let length = 0;
    let place = 0;

    const target = () => {
      const { top, height } = track.getBoundingClientRect();
      // Al irse de la página puede quedar un cuadro con la historia ya fuera del documento.
      if (!height) return place;
      const before = length;
      length = height - canvasHost.clientHeight;
      // Al girar la pantalla cambia el largo de la historia: se vuelve al mismo punto, no al mismo píxel.
      if (before && before !== length && place > 0 && place < 1) {
        window.scrollTo({ top: window.scrollY + top + place * length, behavior: "instant" });
      } else {
        place = range(-top, 0, length);
      }
      return place;
    };

    // Los textos se mueven directo en el DOM: un render de React por cuadro sería desperdicio.
    const show = (p: number) => {
      for (const { id, element } of textElements) {
        const opacity = opacityIn(steps, p, id);
        element.style.opacity = String(opacity);
        element.style.visibility = opacity > 0 ? "visible" : "hidden";
        if (opacity === 0) lower(element);
        else if (opacity >= LEGIBLE && !element.dataset.sube) void raise(element);
      }
      textElements[0].element.style.transform = `translateY(${range(p, 0, steps[0].to) * -18}vh)`;
      countElement.textContent = String(count(p));
      onShow?.(p, stageElement);
      scene?.setProgress(p);
    };

    const follow = (now: number) => {
      request = requestAnimationFrame(follow);
      const goal = target();
      const elapsed = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (progress === goal) return;
      if (progress < 0) progress = goal;
      progress += (goal - progress) * (1 - Math.exp(-elapsed * followRate()));
      if (Math.abs(goal - progress) < 0.00005) progress = goal;
      show(progress);
    };

    const play = () => {
      cancelAnimationFrame(request);
      if (visible) {
        previous = performance.now();
        request = requestAnimationFrame(follow);
        scene?.start();
      } else {
        scene?.stop();
      }
    };

    const giveUp = () => {
      if (cancelled) return;
      const { bottom } = track.getBoundingClientRect();
      const p = target();
      if (bottom <= 0) onFail({ bottom });
      else onFail(p > 0.05 ? { step: stepIn(steps, p) } : null);
    };

    const start = async () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.className = "block size-full";
        const loaded = await load(canvas, {
          compact: isCompact(canvasHost.clientWidth, canvasHost.clientHeight),
          onLost: giveUp,
        });
        if (cancelled) return loaded.dispose();
        scene = loaded;
        scene.resize(canvasHost.clientWidth, canvasHost.clientHeight);
        scene.setProgress(Math.max(0, progress));
        // El plano se empieza a dibujar cuando ya no lo tapa el loader.
        await Promise.all([scene.ready, revealed]);
        if (cancelled) return;
        canvasHost.replaceChildren(canvas);
        play();
        setReady(true);
      } catch (error) {
        console.warn("La escena 3D no está disponible: se muestran imágenes.", error);
        giveUp();
      }
    };

    // El 3D arranca después de que el título ya se pintó y la página terminó de entrar: prepararlo traba algún cuadro.
    const paint = requestAnimationFrame(() => setTimeout(() => void pageSettled().then(() => void (cancelled || start()))));
    const resize = new ResizeObserver(() => scene?.resize(canvasHost.clientWidth, canvasHost.clientHeight));
    resize.observe(canvasHost);
    const unwatch = watchVisible(track, (now) => {
      visible = now;
      play();
    });
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      scene?.setPointer(event.clientX / window.innerWidth - 0.5, event.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    play();

    return () => {
      cancelled = true;
      cancelAnimationFrame(paint);
      cancelAnimationFrame(request);
      resize.disconnect();
      unwatch();
      window.removeEventListener("pointermove", onPointer);
      scene?.dispose();
      canvasHost.replaceChildren();
    };
  }, []);

  return (
    <section
      ref={section}
      data-story={ready ? "3d" : "loading"}
      aria-label={label}
      className={`relative ${className}`}
    >
      <div ref={stage} data-guiado className={`fixed inset-x-0 top-0 h-lvh overflow-hidden ${background.animated}`}>
        <div
          ref={host}
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-500 ${ready ? "" : "opacity-0"}`}
        />
        <div className="relative h-svh">
          {steps.map(({ id }, i) => (
            <Text
              key={id}
              id={id}
              ref={(element) => void (texts.current[id] = element)}
              className={i ? "invisible opacity-0" : "will-change-transform"}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
