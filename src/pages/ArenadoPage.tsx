import { useLanguage } from "../context/useLanguage";
import Band from "../ui/Band";
import ContactCall from "../ui/ContactCall";
import PageHeader from "../ui/PageHeader";

export default function ArenadoPage() {
  const { blasting } = useLanguage().copy;
  return (
    <>
      <PageHeader title={blasting.title} lead={blasting.lead} />
      <picture>
        <source media="(max-width: 759px)" srcSet="/story/frente-tall.webp" width={800} height={560} />
        <img
          src="/story/frente-wide.webp"
          alt={blasting.imageAlt}
          width={1800}
          height={800}
          className="-mt-[clamp(1rem,5vw,5rem)] h-auto w-full"
        />
      </picture>
      <Band tone="tiza">
        <ul className="grid gap-x-[clamp(2rem,5vw,5.5rem)] gap-y-10 md:grid-cols-3">
          {blasting.items.map(({ title, text }) => (
            <li key={title}>
              <h2 className="titulo text-[clamp(1.6rem,2.5vw,2.6rem)]">{title}</h2>
              <p className="mt-4 max-w-[38ch] text-[clamp(1rem,1.2vw,1.15rem)]">{text}</p>
            </li>
          ))}
        </ul>
      </Band>
      <ContactCall />
    </>
  );
}
