import { useRef } from "react";
import { useLanguage } from "../context/useLanguage";
import { trailing, useScrub } from "../lib/useScrub";
import { range } from "../lib/math";
import ContactCall from "../ui/ContactCall";
import PageHeader from "../ui/PageHeader";
import Photo from "../ui/Photo";
import SiteLink from "../ui/SiteLink";
import { RiseText, RiseTitle } from "../ui/Rise";

/** En el mismo orden que `copy.services.items`. */
const SERVICES: { to: string; photo: string; focus?: string }[] = [
  { to: "/servicios/fabricacion", photo: "casco" },
  { to: "/servicios/piping", photo: "manifold" },
  { to: "/servicios/arenado", photo: "arenar", focus: "object-top" },
  { to: "/servicios/alquiler", photo: "pasarela" },
];

/** Los cuatro servicios, unidos por una línea roja que se dibuja al bajar y termina en el llamado. */
export default function ServicesPage() {
  const { services } = useLanguage().copy;
  const list = useRef<HTMLUListElement>(null);

  useScrub(
    list,
    (p) => {
      const tip = p * list.current!.offsetHeight;
      for (const band of list.current!.children as HTMLCollectionOf<HTMLElement>) {
        band.style.setProperty("--p", String(range(tip, band.offsetTop, band.offsetTop + band.offsetHeight)));
      }
    },
    trailing,
  );

  return (
    <>
      <PageHeader title={services.title} lead={services.lead} />
      <ul ref={list} className="relative">
        {services.items.map(({ title, text, link, alt }, i) => (
          <li
            key={title}
            data-side={i % 2 ? "right" : "left"}
            className={`tajo group ${i % 2 ? "bg-plano" : "bg-noche"} has-[a:focus-visible]:outline-3 has-[a:focus-visible]:-outline-offset-8 has-[a:focus-visible]:outline-tiza`}
          >
            <div className="tajo-foto">
              <Photo name={SERVICES[i].photo} shape="half" alt={alt} className={`size-full ${SERVICES[i].focus ?? ""}`} />
            </div>
            <div data-line aria-hidden="true" className="tajo-linea" />
            <div className="tajo-texto">
              <RiseTitle text={title} />
              <RiseText className="mt-3 mb-2 max-w-[42ch] text-bruma">{text}</RiseText>
              <SiteLink
                to={SERVICES[i].to}
                className="inline-block py-1.5 font-[650] underline decoration-2 underline-offset-[0.35em] outline-none group-hover:decoration-4 after:absolute after:inset-0"
              >
                {link}
              </SiteLink>
            </div>
          </li>
        ))}
      </ul>
      <ContactCall />
    </>
  );
}
