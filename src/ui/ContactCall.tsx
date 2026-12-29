import { useLanguage } from "../context/useLanguage";
import Button from "./Button";

/** El único llamado con el que cierran las páginas internas. */
export default function ContactCall() {
  const { call } = useLanguage().copy.site;
  return (
    <section className="grid items-center gap-x-16 gap-y-8 bg-rojo px-margen py-[clamp(4rem,11vh,7.5rem)] text-tiza md:grid-cols-[1.5fr_1fr]">
      <h2 className="titulo max-w-[20ch]">{call.title}</h2>
      <div>
        <p className="cuerpo mb-6 max-w-[44ch]">{call.text}</p>
        <Button to="/contacto" variant="light">{call.button}</Button>
      </div>
    </section>
  );
}
