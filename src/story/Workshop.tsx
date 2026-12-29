import { useRef } from "react";
import { useLanguage } from "../context/useLanguage";
import { useScrub } from "../lib/useScrub";
import Photo from "../ui/Photo";
import { wipeAt } from "./wipe";

/** En el orden de `workshop.steps`. */
const PHOTOS = ["armar", "soldar", "pintar", "terminar", "entregar"];

/**
 * La historia de la pileta, ahora con fotos reales. Cada una entra cortando a la anterior con la
 * diagonal del logo. Con movimiento reducido van una abajo de la otra.
 */
export default function Workshop() {
  const { title, steps } = useLanguage().copy.home.workshop;
  const track = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLLIElement | null)[]>([]);

  useScrub(track, (p) => {
    layers.current.forEach((layer, i) => i && layer?.style.setProperty("--in", String(wipeAt(p, i, steps.length))));
  });

  return (
    <section className="relative z-10 bg-noche text-tiza">
      <h2 className="titulo px-margen py-[clamp(6rem,20vh,13rem)] text-[clamp(1.9rem,6.4vw,7.4rem)]">
        <span className="block">{title[0]}</span> <span className="block">{title[1]}</span>
      </h2>
      <div ref={track} data-workshop className="motion-safe:h-[440svh]">
        <ol className="motion-safe:sticky motion-safe:top-0 motion-safe:h-svh motion-safe:overflow-hidden">
          {steps.map(({ title, text, alt }, i) => (
            <li
              key={title}
              ref={(element) => void (layers.current[i] = element)}
              className={`relative h-svh min-h-[30rem] overflow-hidden bg-plano motion-safe:absolute motion-safe:inset-0 motion-safe:min-h-0 ${i ? "motion-safe:corte" : ""}`}
            >
              <Photo name={PHOTOS[i]} alt={alt} className="absolute inset-0 size-full compact:h-[calc(100%-11.5rem)]" />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-plano via-plano/70 to-transparent px-margen pt-[22vh] pb-[clamp(2rem,6svh,4rem)] compact:top-[calc(100%-11.5rem)] compact:bg-none compact:pt-6">
                <h3 className="titulo text-[clamp(2.4rem,9vw,10rem)]">{title}</h3>
                <p className="mt-3 max-w-[52ch] text-[clamp(1.05rem,1.45vw,1.45rem)] md:mt-5">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
