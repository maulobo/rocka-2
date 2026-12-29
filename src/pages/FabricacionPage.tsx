import { useLanguage } from "../context/useLanguage";
import type { EquipmentKind } from "../scene/equipmentModels";
import BlueprintImage from "../ui/BlueprintImage";
import ContactCall from "../ui/ContactCall";
import PageHeader from "../ui/PageHeader";
import Photo from "../ui/Photo";
import { RiseText, RiseTitle } from "../ui/Rise";

/** En el mismo orden que `copy.fabrication.groups`. */
const DRAWINGS: EquipmentKind[] = ["cisterna-gasoil", "estructura", "piping", "modulo"];

export default function FabricacionPage() {
  const { fabrication } = useLanguage().copy;
  const { tanks } = fabrication;
  return (
    <>
      <PageHeader title={fabrication.title} lead={fabrication.lead} />
      <section aria-labelledby="tanks" className="bg-tiza px-margen py-[clamp(4rem,12vh,8.5rem)] text-tinta">
        <div className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <div>
            <RiseTitle id="tanks" text={tanks.title} className="text-noche" />
            <RiseText className="mt-3 max-w-[44ch]">{tanks.text}</RiseText>
            <Photo name="terminar" shape="half" compact="mini" alt={tanks.alt} className="mt-[clamp(1.5rem,4vh,2.5rem)] h-auto w-full" />
          </div>
          <div>
            <ul>
              {tanks.kinds.map(({ title, text }) => (
                <li key={title} className="border-t border-noche/20 py-[clamp(1.1rem,2.8vh,1.75rem)]">
                  <h3 className="subtitulo text-noche">{title}</h3>
                  <p className="cuerpo mt-1.5 max-w-[60ch]">{text}</p>
                </li>
              ))}
            </ul>
            <p className="border-t-3 border-rojo subtitulo pt-[clamp(1.1rem,2.8vh,1.75rem)] text-noche">{tanks.sizes}</p>
          </div>
        </div>
      </section>
      <div className="px-margen py-[clamp(4rem,11vh,8rem)]">
        <ul className="grid border-t border-l border-tiza/30 md:grid-cols-2">
          {fabrication.groups.map(({ title, text, specs }, i) => (
            <li key={title} className="group border-r border-b border-tiza/30 p-[clamp(1.1rem,2.6vw,2.75rem)]">
              <BlueprintImage kind={DRAWINGS[i]} />
              <h2 className="subtitulo mt-6">{title}</h2>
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
          <RiseTitle text={fabrication.caseTitle} />
          <RiseText className="mt-3 max-w-[50ch] text-bruma">{fabrication.caseText}</RiseText>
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
