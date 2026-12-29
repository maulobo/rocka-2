import { useEffect, useRef } from "react";
import { useLanguage } from "../context/useLanguage";
import { lower, raise } from "../lib/rise";
import { useScrub } from "../lib/useScrub";
import { watchVisible } from "../lib/watchVisible";
import Photo from "../ui/Photo";
import { wipeAt } from "./wipe";
import { RiseText, RiseTitle } from "../ui/Rise";

/** En el orden de `workshop.steps`. */
const PHOTOS = ["armar", "soldar", "pintar", "terminar", "entregar"];

/** Cuánto tiene que haber entrado una foto para que suba su texto: recién ahí la diagonal lo destapa. */
const UNCOVERED = 0.8;

/**
 * La historia de la pileta, ahora con fotos reales. Cada una entra cortando a la anterior con la
 * diagonal del logo. Con movimiento reducido van una abajo de la otra.
 */
export default function Workshop() {
  const { title, steps } = useLanguage().copy.home.workshop;
  const track = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLLIElement | null)[]>([]);

  useScrub(track, (p) => {
    layers.current.forEach((layer, i) => {
      if (!i || !layer) return;
      const wipe = wipeAt(p, i, steps.length);
      layer.style.setProperty("--in", String(wipe));
      if (wipe === 0) lower(layer);
      else if (wipe >= UNCOVERED && !layer.dataset.sube) void raise(layer);
    });
  });

  // Tapadas por el corte, el navegador no las baja hasta que asoman: se piden todas un poco antes de llegar.
  useEffect(
    () =>
      watchVisible(
        track.current!,
        (near) => near && track.current?.querySelectorAll("img").forEach((photo) => (photo.loading = "eager")),
        { rootMargin: "200% 0px" },
      ),
    [],
  );

  return (
    <section className="relative z-10 bg-noche text-tiza">
      <RiseTitle text={title} className="px-margen py-[clamp(4rem,13vh,8rem)]" />
      <div ref={track} data-workshop className="motion-safe:h-[440svh]">
        <ol className="motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden">
          {steps.map(({ title, text, alt }, i) => (
            <li
              key={title}
              data-guiado={i ? "" : undefined}
              ref={(element) => void (layers.current[i] = element)}
              className={`relative h-svh min-h-[30rem] overflow-hidden bg-plano motion-safe:absolute motion-safe:inset-0 motion-safe:min-h-0 ${i ? "motion-safe:corte" : ""}`}
            >
              <Photo name={PHOTOS[i]} alt={alt} className="absolute inset-0 size-full compact:h-[calc(100%-11.5rem)]" />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-plano via-plano/70 to-transparent px-margen pt-[22vh] pb-[clamp(2rem,6svh,4rem)] compact:top-[calc(100%-11.5rem)] compact:bg-none compact:pt-6">
                <RiseTitle as="h3" text={title} />
                <RiseText className="mt-2 max-w-[52ch]">{text}</RiseText>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
