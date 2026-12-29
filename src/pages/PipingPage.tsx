import { useLanguage } from "../context/useLanguage";
import type { EquipmentKind } from "../scene/equipmentModels";
import BlueprintImage from "../ui/BlueprintImage";
import ContactCall from "../ui/ContactCall";
import PageHeader from "../ui/PageHeader";

/** En el mismo orden que `copy.piping.items`. */
const DRAWINGS: EquipmentKind[] = ["estructura", "skid", "piping"];

export default function PipingPage() {
  const { piping } = useLanguage().copy;
  return (
    <>
      <PageHeader title={piping.title} lead={piping.lead} />
      <ul className="grid gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-14 px-margen pb-[clamp(4rem,11vh,8rem)] lg:grid-cols-3">
        {piping.items.map(({ title, text }, i) => (
          <li key={title} className="group grid items-center gap-x-8 sm:max-lg:grid-cols-2">
            <BlueprintImage kind={DRAWINGS[i]} />
            <div className="lg:self-start">
              <h2 className="titulo mt-4 text-[clamp(1.6rem,2.3vw,2.4rem)]">{title}</h2>
              <p className="mt-3 max-w-[42ch] text-bruma">{text}</p>
            </div>
          </li>
        ))}
      </ul>
      <ContactCall />
    </>
  );
}
