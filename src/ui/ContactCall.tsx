import { useLanguage } from "../context/useLanguage";
import Button from "./Button";
import { RiseText, RiseTitle } from "./Rise";

/** El único llamado con el que cierran las páginas internas. */
export default function ContactCall() {
  const { call } = useLanguage().copy.site;
  return (
    <section className="grid items-center gap-x-16 gap-y-8 bg-rojo px-margen py-[clamp(4rem,11vh,7.5rem)] text-tiza md:grid-cols-[1.5fr_1fr]">
      <RiseTitle text={call.title} className="max-w-[20ch]" />
      <div>
        <RiseText className="mb-6 max-w-[44ch]">{call.text}</RiseText>
        <Button to="/contacto" variant="light">{call.button}</Button>
      </div>
    </section>
  );
}
