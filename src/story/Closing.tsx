import { useLanguage } from "../context/useLanguage";
import Button from "../ui/Button";
import ClientLogos from "../ui/ClientLogos";
import { RiseText, RiseTitle } from "../ui/Rise";

/** Cierre rojo: tapa la escena al subir. */
export default function Closing() {
  const { closing } = useLanguage().copy.home;
  return (
    <section className="relative z-10 bg-rojo px-margen py-[clamp(4rem,12vh,8rem)] text-tiza">
      <RiseTitle text={closing.title} className="max-w-[24ch]" />
      <div className="mt-[clamp(1.25rem,3.5vh,2.25rem)] grid items-start gap-[clamp(2.5rem,6vw,7rem)] md:grid-cols-[1fr_1.5fr]">
        <div>
          <RiseText className="mb-7 max-w-[44ch]">{closing.text}</RiseText>
          <Button to="/contacto" variant="light">{closing.cta}</Button>
        </div>
        <ClientLogos />
      </div>
    </section>
  );
}
