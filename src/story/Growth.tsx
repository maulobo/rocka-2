import { useLanguage } from "../context/useLanguage";
import { SITE } from "../data/site";
import Button from "../ui/Button";
import Photo from "../ui/Photo";
import ShedDrawing from "../ui/ShedDrawing";

const TEXT = "cuerpo mt-2 max-w-[44ch]";
const ROW = "grid items-center gap-x-[clamp(2rem,6vw,7rem)] gap-y-8 px-margen md:grid-cols-[1fr_1.4fr]";

/** El crecimiento de la empresa, año por año. */
export default function Growth() {
  const { title, places, start, workshop, sheds } = useLanguage().copy.home.growth;
  return (
    <section data-growth aria-labelledby="growth-title" className="relative z-10 bg-tiza text-tinta">
      <div className="px-margen pt-[clamp(4rem,12vh,8rem)]">
        <h2 id="growth-title" className="titulo text-noche">{title}</h2>
        <p className={TEXT}>{places}</p>
      </div>
      <ol>
        <li className="px-margen pt-[clamp(2.5rem,8vh,5rem)]">
          <Year value="2013" title={start.title} />
          <p className={TEXT}>{start.text}</p>
        </li>
        <li className={`pt-[clamp(2.5rem,8vh,5rem)] pb-[clamp(4rem,12vh,8rem)] ${ROW}`}>
          <div>
            <Year value="2023" title={workshop.title} />
            <p className={TEXT}>{workshop.text}</p>
          </div>
          <Photo name="taller" alt={workshop.alt} className="h-auto w-full" />
        </li>
        <li className={`overflow-hidden bg-noche py-[clamp(4rem,12vh,8rem)] text-tiza ${ROW}`}>
          <div>
            <Year value="2026" title={sheds.title} />
            <p className={`mb-7 ${TEXT}`}>{sheds.text}</p>
            <Button href={`mailto:${SITE.shedsEmail}`}>{sheds.cta}</Button>
          </div>
          <ShedDrawing className="w-full" />
        </li>
      </ol>
    </section>
  );
}

function Year({ value, title }: { value: string; title: string }) {
  return (
    <>
      <time className="titulo block">{value}</time>
      <h3 className="subtitulo mt-1">{title}</h3>
    </>
  );
}
