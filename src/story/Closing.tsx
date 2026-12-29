import { useLanguage } from "../context/useLanguage";
import Button from "../ui/Button";
import ClientLogos from "../ui/ClientLogos";

/** Cierre rojo: tapa la escena al subir. */
export default function Closing() {
  const { closing } = useLanguage().copy.home;
  return (
    <section className="relative z-10 bg-rojo px-margen py-[clamp(4rem,12vh,8rem)] text-tiza">
      <h2 className="titulo max-w-[24ch]">{closing.title}</h2>
      <div className="mt-[clamp(1.25rem,3.5vh,2.25rem)] grid items-start gap-[clamp(2.5rem,6vw,7rem)] md:grid-cols-[1fr_1.5fr]">
        <div>
          <p className="cuerpo mb-7 max-w-[44ch]">{closing.text}</p>
          <Button to="/contacto" variant="light">{closing.cta}</Button>
        </div>
        <ClientLogos />
      </div>
    </section>
  );
}
