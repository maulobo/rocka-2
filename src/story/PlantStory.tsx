import { useLanguage } from "../context/useLanguage";
import StoryStage, { type StoryTextProps } from "./StoryStage";
import { PLANT_STEPS, deliveredAt, type PlantStepId } from "./plant";

const PAPER = "bg-[radial-gradient(90%_90%_at_62%_40%,var(--color-tiza),var(--color-cielo)_75%)]";

/** El crecimiento de la empresa, contado por una maqueta de la planta que se va armando. */
export default function PlantStory() {
  const { storyLabel } = useLanguage().copy.company;
  return (
    <StoryStage
      label={storyLabel}
      steps={PLANT_STEPS}
      Text={PlantText}
      count={(p) => Math.max(1, deliveredAt(p))}
      load={async (canvas, options) => (await import("../scene/PlantScene")).createPlantScene(canvas, options)}
      className="h-[700lvh]"
      background={{ animated: PAPER, still: () => PAPER }}
      light
    />
  );
}

const PLACE = "absolute isolate inset-x-margen bottom-[clamp(2rem,8svh,5.5rem)] text-noche";
/** En vertical la placa pasa por debajo del texto: ahí se pierde en el fondo, y el texto se lee limpio. */
const VEIL =
  "compact:before:absolute compact:before:-inset-x-margen compact:before:-top-16 compact:before:-bottom-[clamp(2rem,8svh,5.5rem)] compact:before:-z-10 compact:before:bg-linear-to-t compact:before:from-cielo compact:before:from-65% compact:before:to-transparent";
const TEXT = "mt-[clamp(0.6rem,1.6svh,1.1rem)] text-[clamp(1.05rem,1.3vw,1.3rem)] leading-[1.45] text-tinta";

function PlantText({ id, ref, className = "" }: StoryTextProps<PlantStepId>) {
  const { opening, steps } = useLanguage().copy.company;
  if (id === "planta") {
    return (
      <div ref={ref} className={`${PLACE} ${VEIL} ${className}`}>
        <h1 className="titulo text-[clamp(2.5rem,6.4vw,7.6rem)]">
          {opening.title.map((line) => (
            <span key={line} className="block">{line} </span>
          ))}
        </h1>
        <p className={`max-w-[40ch] ${TEXT}`}>{opening.text}</p>
      </div>
    );
  }
  const { mark, title, text } = steps[id];
  return (
    <div ref={ref} className={`${PLACE} ${VEIL} md:not-compact:right-auto md:not-compact:w-[min(32rem,38vw)] ${className}`}>
      {/* El lector de pantalla recibe siempre la cifra final, no la cuenta. */}
      <h2 aria-label={`${mark} ${title}`} className="titulo">
        <span
          data-count={id === "entrega" || undefined}
          className="-ml-[0.04em] block text-[clamp(4.2rem,9.6vw,11.5rem)] leading-[0.84] text-rojo tabular-nums"
        >
          {mark}
        </span>
        <span className="mt-[0.45em] block text-[clamp(1.75rem,3.3vw,3.8rem)]">{title}</span>
      </h2>
      <p className={`max-w-[34ch] ${TEXT}`}>{text}</p>
    </div>
  );
}
