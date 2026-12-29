import { useLayoutEffect, useRef } from "react";
import type { StoryProps } from "./StoryStage";

/**
 * Desde dónde seguir cuando el 3D se cae a mitad de camino: el paso que se estaba viendo o,
 * si la historia ya había pasado, a qué altura quedaba su final.
 */
export type Resume<Id extends string = string> = { step: Id } | { bottom: number } | null;

type Props<Id extends string> = Pick<StoryProps<Id>, "label" | "steps" | "Text" | "background" | "light"> & {
  resume: Resume<Id>;
};

/** La misma historia en imágenes, una por paso y sin movimiento. */
export default function StoryStills<Id extends string>({ label, steps, Text, background, light, resume }: Props<Id>) {
  const section = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!resume) return;
    const element = section.current!;
    if ("step" in resume) {
      element.querySelector(`[data-step="${resume.step}"]`)!.scrollIntoView({ behavior: "instant" });
    } else {
      window.scrollBy({ top: element.getBoundingClientRect().bottom - resume.bottom, behavior: "instant" });
    }
  }, [resume]);

  return (
    <section ref={section} data-story="stills" data-light={light || undefined} aria-label={label}>
      {steps.map(({ id }, i) => (
        <div key={id} data-step={id} className={`relative h-svh min-h-[34rem] overflow-hidden ${background.still(id)}`}>
          <picture>
            <source media="(max-width: 759px), (orientation: portrait)" srcSet={`/story/${id}-tall.webp`} />
            <img
              src={`/story/${id}-wide.webp`}
              alt=""
              loading={i ? "lazy" : "eager"}
              className="absolute inset-0 size-full object-cover"
            />
          </picture>
          <Text id={id} />
        </div>
      ))}
    </section>
  );
}
