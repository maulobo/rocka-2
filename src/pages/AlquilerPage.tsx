import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { CATEGORIES, EQUIPMENT, type Category, type Equipment } from "../data/equipment";
import BlueprintImage from "../ui/BlueprintImage";
import ContactCall from "../ui/ContactCall";
import Photo from "../ui/Photo";

export default function AlquilerPage() {
  const { equipment } = useLanguage().copy;
  const [filter, setFilter] = useState<Category | "all">("all");
  const matches = ({ category }: Equipment) => filter === "all" || category === filter;

  return (
    <>
      <header className="bg-plano pt-[4.7rem] md:pt-[5.4rem]">
        <div className="tajo tajo-solo" data-side="right">
          <div className="tajo-foto">
            <Photo name="pileta" shape="half" alt={equipment.photoAlt} className="size-full" />
          </div>
          <div data-line aria-hidden="true" className="tajo-linea" />
          <div className="tajo-texto">
            <h1 className="titulo text-[clamp(2.35rem,5.3vw,6.6rem)]">{equipment.title}</h1>
            <p className="mt-[clamp(1rem,1.9vw,2.25rem)] max-w-[38ch] text-[clamp(1.05rem,1.35vw,1.6rem)] leading-[1.45] text-bruma">
              {equipment.lead}
            </p>
          </div>
        </div>
      </header>
      <section className="px-margen pt-[clamp(1.5rem,6vh,4rem)] pb-[clamp(4rem,11vh,8rem)]">
        <div className="mb-7 flex flex-wrap items-center gap-x-8 gap-y-4">
          <div role="group" aria-label={equipment.filterLabel} className="flex flex-wrap gap-2">
            {(["all", ...CATEGORIES] as const).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={filter === key}
                onClick={() => setFilter(key)}
                className="rounded-[3px] px-4 py-2.5 font-[650] ring-2 ring-tiza/45 transition-colors ring-inset hover:ring-tiza aria-pressed:bg-rojo aria-pressed:text-tiza aria-pressed:ring-rojo"
              >
                {key === "all" ? equipment.all : equipment.categories[key]}
              </button>
            ))}
          </div>
          <p role="status" className="text-bruma">
            {equipment.count(EQUIPMENT.filter(matches).length)}
          </p>
        </div>
        <ul className="grid border-t border-l border-tiza/30 sm:grid-cols-2 lg:grid-cols-3">
          {/* Los que no coinciden se esconden en lugar de sacarse: al volver, siguen terminados. */}
          {EQUIPMENT.map((item, i) => (
            <li key={item.id} hidden={!matches(item)} className="border-r border-b border-tiza/30">
              <EquipmentCard {...item} delay={(i % 3) * 140} />
            </li>
          ))}
        </ul>
      </section>
      <figure className="relative">
        <Photo name="camion" compact="mini" alt={equipment.truckAlt} className="aspect-[8/5] w-full lg:aspect-[2/1]" />
        <figcaption className="absolute bottom-0 left-0 bg-rojo pt-4 pr-14 pl-margen font-[650] [clip-path:polygon(0_0,calc(100%-2.2rem)_0,100%_100%,0_100%)]">
          {equipment.truckCaption}
        </figcaption>
      </figure>
      <ContactCall />
    </>
  );
}

function EquipmentCard({ kind, scale, name, capacity, specs, tipo, delay }: Equipment & { delay: number }) {
  const { copy, lang } = useLanguage();
  const title = useId();
  return (
    <article
      aria-labelledby={title}
      className="group relative flex h-full flex-col px-[clamp(1.1rem,1.9vw,1.9rem)] pb-[clamp(1.1rem,1.9vw,1.9rem)] has-[a:focus-visible]:outline-3 has-[a:focus-visible]:-outline-offset-3 has-[a:focus-visible]:outline-tiza"
    >
      <BlueprintImage kind={kind} scale={scale} delay={delay} className="-mx-[clamp(1.1rem,1.9vw,1.9rem)] mb-2" />
      <h2 id={title} className="text-[1.15rem] font-[650]">
        {name[lang]}
        {capacity && <span className="titulo mt-1.5 block text-[clamp(2rem,3vw,3rem)]">{capacity[lang]}</span>}
      </h2>
      <dl className="mt-4 mb-6 space-y-1.5 text-bruma">
        {specs.map(({ label, value }) => (
          <div key={label.es} className="flex flex-wrap gap-x-2">
            <dt>{label[lang]}:</dt>
            <dd className="text-tiza">{value[lang]}</dd>
          </div>
        ))}
      </dl>
      <Link
        to={tipo ? `/consulta?tipo=${tipo}` : "/contacto"}
        className="mt-auto self-start py-1 font-[650] underline decoration-2 underline-offset-[0.35em] outline-none group-hover:decoration-4 after:absolute after:inset-0"
      >
        {tipo ? copy.equipment.order : copy.equipment.ask}
      </Link>
    </article>
  );
}
