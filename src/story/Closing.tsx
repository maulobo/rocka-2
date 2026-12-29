import { useLanguage } from "../context/useLanguage";
import Button from "../ui/Button";
import ClientLogos from "../ui/ClientLogos";

/** Cierre rojo: tapa la escena al subir. */
export default function Closing() {
  const { closing } = useLanguage().copy.home;
  return (
    <section className="relative z-10 bg-rojo px-margen pt-[clamp(6rem,16vh,11rem)] pb-[clamp(4rem,12vh,8rem)] text-tiza">
      <h2 className="titulo max-w-[16ch] text-[clamp(2rem,6.2vw,7rem)]">{closing.title}</h2>
      <div className="mt-[clamp(3rem,8vh,6rem)] grid items-start gap-[clamp(2.5rem,6vw,7rem)] md:grid-cols-[1fr_1.5fr]">
        <div>
          <p className="mb-7 max-w-[42ch] text-[clamp(1.1rem,1.45vw,1.45rem)]">{closing.text}</p>
          <Button to="/contacto" variant="light">{closing.cta}</Button>
        </div>
        <ClientLogos />
      </div>
    </section>
  );
}
