import { useLanguage } from "../context/useLanguage";
import { SITE } from "../data/site";
import Button from "../ui/Button";
import Photo from "../ui/Photo";
import ShedDrawing from "../ui/ShedDrawing";

const TITLE = "titulo text-[clamp(1.6rem,3vw,3.2rem)]";
const TEXT = "mt-4 max-w-[42ch] text-[clamp(1.05rem,1.35vw,1.35rem)] leading-[1.45]";

/** El crecimiento de la empresa. El tamaño de cada año crece con ella. */
export default function Growth() {
  const { title, places, start, workshop, sheds } = useLanguage().copy.home.growth;
  return (
    <section data-growth aria-labelledby="growth-title" className="relative z-10 bg-tiza text-tinta">
      <div className="px-margen pt-[clamp(5rem,15vh,10rem)]">
        <h2 id="growth-title" className="titulo text-[clamp(2.1rem,6.4vw,7.4rem)]">{title}</h2>
        <p className={TEXT}>{places}</p>
      </div>
      <ol>
        <li className="px-margen pt-[clamp(4rem,12vh,8rem)]">
          <time className="titulo -ml-[0.04em] block text-[clamp(2.6rem,7vw,8rem)]">2013</time>
          <h3 className={`mt-4 ${TITLE}`}>{start.title}</h3>
          <p className={TEXT}>{start.text}</p>
        </li>
        <li className="px-margen pt-[clamp(4rem,12vh,8rem)] pb-[clamp(5rem,15vh,10rem)]">
          <time className="titulo -ml-[0.04em] block text-[clamp(5rem,17vw,19rem)] leading-[0.86]">2023</time>
          <div className="mt-[clamp(1.5rem,4vh,3rem)] grid gap-[clamp(2rem,5vw,6rem)] md:grid-cols-[1fr_1.7fr]">
            <div>
              <h3 className={TITLE}>{workshop.title}</h3>
              <p className={TEXT}>{workshop.text}</p>
            </div>
            <Photo name="taller" alt={workshop.alt} className="h-auto w-full" />
          </div>
        </li>
        <li className="overflow-hidden bg-noche pt-[clamp(3rem,9vh,6rem)] pb-[clamp(4rem,12vh,8rem)] text-tiza">
          {/* Cuatro cifras de margen a margen. */}
          <time className="titulo ml-[calc(var(--spacing-margen)-0.04em)] block text-[calc((100vw-2*var(--spacing-margen))/2.9)] leading-[0.82]">2026</time>
          <div className="mt-[clamp(2rem,6vh,4rem)] grid items-center gap-[clamp(2rem,5vw,6rem)] px-margen md:grid-cols-[1fr_1.7fr]">
            <div>
              <h3 className={TITLE}>{sheds.title}</h3>
              <p className={`mb-8 ${TEXT}`}>{sheds.text}</p>
              <Button href={`mailto:${SITE.shedsEmail}`}>{sheds.cta}</Button>
            </div>
            <ShedDrawing className="w-full" />
          </div>
        </li>
      </ol>
    </section>
  );
}
