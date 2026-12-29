import { useLanguage } from "../context/useLanguage";
import type { EquipmentKind } from "../scene/equipmentModels";
import BlueprintImage from "../ui/BlueprintImage";
import ContactCall from "../ui/ContactCall";
import PageHeader from "../ui/PageHeader";

/** En el mismo orden que `copy.fabrication.groups`. */
const DRAWINGS: EquipmentKind[] = ["pileta-acumulacion", "cisterna-gasoil", "estructura", "piping"];

export default function FabricacionPage() {
  const { fabrication } = useLanguage().copy;
  return (
    <>
      <PageHeader title={fabrication.title} lead={fabrication.lead} />
      <div className="px-margen pb-[clamp(4rem,11vh,8rem)]">
        <ul className="grid border-t border-l border-tiza/30 md:grid-cols-2">
          {fabrication.groups.map(({ title, text, specs }, i) => (
            <li key={title} className="group border-r border-b border-tiza/30 p-[clamp(1.1rem,2.6vw,2.75rem)]">
              <BlueprintImage kind={DRAWINGS[i]} />
              <h2 className="titulo mt-6 text-[clamp(1.6rem,2.7vw,2.7rem)]">{title}</h2>
              <p className="mt-3 max-w-[46ch] text-bruma">{text}</p>
              <ul className="mt-5 list-[square] space-y-1.5 pl-5 marker:text-tiza">
                {specs.map((spec) => (
                  <li key={spec}>{spec}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
      <section className="bg-noche pt-[clamp(3.5rem,9vh,6.5rem)]">
        <div className="relative px-margen">
          <h2 className="titulo text-[clamp(2rem,5.6vw,6.2rem)]">{fabrication.caseTitle}</h2>
          <p className="mt-4 max-w-[50ch] text-[clamp(1rem,1.3vw,1.25rem)] text-bruma">{fabrication.caseText}</p>
        </div>
        {/* La parte de arriba de la imagen es cielo vacío: el texto se le sube encima. */}
        <picture>
          <source media="(max-width: 759px)" srcSet="/story/flota-tall.webp" width={750} height={1500} />
          <img
            src="/story/flota-wide.webp"
            alt=""
            width={1600}
            height={1000}
            loading="lazy"
            className="-mt-[15vw] h-auto w-full max-md:-mt-[62vw] max-md:aspect-[75/112] max-md:object-cover max-md:object-top"
          />
        </picture>
      </section>
      <ContactCall />
    </>
  );
}
