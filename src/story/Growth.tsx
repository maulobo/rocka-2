import { useLanguage } from "../context/useLanguage";
import { SITE } from "../data/site";
import Button from "../ui/Button";
import Photo from "../ui/Photo";
import ShedDrawing from "../ui/ShedDrawing";
import { RiseText, RiseTitle } from "../ui/Rise";

const TEXT = "mt-2 max-w-[44ch]";
const ROW = "grid items-center gap-x-[clamp(2rem,6vw,7rem)] gap-y-8 px-margen md:grid-cols-[1fr_1.4fr]";

/** El crecimiento de la empresa, año por año. */
export default function Growth() {
  const { title, places, start, workshop, sheds } = useLanguage().copy.home.growth;
  return (
    <section data-growth aria-labelledby="growth-title" className="relative z-10 bg-tiza text-tinta">
      <div className="px-margen pt-[clamp(4rem,12vh,8rem)]">
        <RiseTitle id="growth-title" text={title} className="text-noche" />
        <RiseText className={TEXT}>{places}</RiseText>
      </div>
      <ol>
        <li className="px-margen pt-[clamp(2.5rem,8vh,5rem)]">
          <Year value="2013" title={start.title} />
          <RiseText className={TEXT}>{start.text}</RiseText>
        </li>
        <li className={`pt-[clamp(2.5rem,8vh,5rem)] pb-[clamp(4rem,12vh,8rem)] ${ROW}`}>
          <div>
            <Year value="2023" title={workshop.title} />
            <RiseText className={TEXT}>{workshop.text}</RiseText>
          </div>
          <Photo name="taller" alt={workshop.alt} className="h-auto w-full" />
        </li>
        <li className={`overflow-hidden bg-noche py-[clamp(4rem,12vh,8rem)] text-tiza ${ROW}`}>
          <div>
            <Year value="2026" title={sheds.title} />
            <RiseText className={`mb-7 ${TEXT}`}>{sheds.text}</RiseText>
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
      <RiseTitle as="time" text={value} className="block" />
      <RiseText as="h3" size="subtitulo" className="mt-1">{title}</RiseText>
    </>
  );
}
