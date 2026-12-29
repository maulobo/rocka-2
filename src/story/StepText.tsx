import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import type { StoryTextProps } from "./StoryStage";
import type { StepId } from "./timeline";

const BODY = "text-[clamp(1rem,1.3vw,1.3rem)] leading-[1.45] text-bruma";

/** Dónde se apoya cada texto dentro de una pantalla. La portada ocupa la pantalla entera. */
const PLACE: Record<StepId, string> = {
  plano: "absolute inset-0",
  fabricacion: "",
  pintura: "",
  equipos: "",
  flota: "absolute inset-x-margen top-[13svh]",
};
const LOWER_LEFT =
  "absolute inset-x-margen bottom-[5.6rem] md:right-auto md:bottom-[clamp(6.5rem,16svh,10rem)] md:w-[min(31rem,36vw)]";

/** El texto de un paso. */
export default function StepText({ id, ref, className = "" }: StoryTextProps<StepId>) {
  const { steps } = useLanguage().copy.home;
  return (
    <div ref={ref} className={`${PLACE[id] || LOWER_LEFT} ${className}`}>
      {id === "plano" && <Opening {...steps.plano} />}
      {id === "flota" && <Fleet {...steps.flota} />}
      {id !== "plano" && id !== "flota" && (
        <>
          <h2 className="titulo mb-4 text-[clamp(1.9rem,3.7vw,4rem)]">{steps[id].title}</h2>
          <p className={`max-w-[38ch] ${BODY}`}>{steps[id].text}</p>
          <Link
            to={steps[id].link.to}
            className="mt-3 inline-block py-1.5 font-[650] underline decoration-2 underline-offset-[0.35em] hover:decoration-rojo"
          >
            {steps[id].link.label}
          </Link>
        </>
      )}
    </div>
  );
}

function Opening({ title, text }: { title: string; text: string }) {
  const [first, second] = title.split(/, /);
  return (
    <>
      <h1 className="titulo absolute bottom-[clamp(6rem,13svh,9rem)] left-margen text-[clamp(2rem,8.7vw,4.1rem)] md:bottom-[clamp(2.5rem,5svh,4rem)] md:text-[clamp(2rem,6.5vw,7.4rem)]">
        <span className="block">{first},</span> <span className="block">{second}</span>
      </h1>
      <p className="absolute top-[13svh] left-margen max-w-[36ch] pr-margen text-[clamp(1rem,1.25vw,1.25rem)] text-bruma md:top-[19svh]">
        {text}
      </p>
    </>
  );
}

function Fleet({ title, text }: { title: string; text: string }) {
  const [number, ...words] = title.split(" ");
  return (
    <>
      {/* El lector de pantalla recibe siempre la cifra final, no la cuenta. */}
      <h2 aria-label={title} className="titulo mb-3 text-[clamp(2rem,5.6vw,6.2rem)]">
        <span data-count className="tabular-nums">
          {number}
        </span>{" "}
        {words.join(" ")}
      </h2>
      <p className={`max-w-[44ch] ${BODY}`}>{text}</p>
    </>
  );
}
