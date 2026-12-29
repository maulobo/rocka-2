import { useLanguage } from "../context/useLanguage";
import { useRise } from "../lib/rise";
import type { StoryTextProps } from "./StoryStage";
import type { StepId } from "./timeline";
import SiteLink from "../ui/SiteLink";
import { RiseText, RiseTitle, Word } from "../ui/Rise";

const BODY = "text-bruma";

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
          <RiseTitle text={steps[id].title} className="mb-3" />
          <RiseText className={`max-w-[38ch] ${BODY}`}>{steps[id].text}</RiseText>
          <SiteLink
            to={steps[id].link.to}
            className="mt-3 inline-block py-1.5 font-[650] underline decoration-2 underline-offset-[0.35em] hover:decoration-rojo"
          >
            {steps[id].link.label}
          </SiteLink>
        </>
      )}
    </div>
  );
}

function Opening({ title, text }: { title: string; text: string }) {
  const [first, second] = title.split(/, /);
  return (
    <div className="absolute bottom-[clamp(5.5rem,13svh,9rem)] left-margen pr-margen md:bottom-[clamp(2.5rem,7svh,5rem)]">
      <RiseTitle as="h1" text={[`${first},`, second]} />
      <RiseText className={`mt-3 max-w-[46ch] ${BODY}`}>{text}</RiseText>
    </div>
  );
}

function Fleet({ title, text }: { title: string; text: string }) {
  const [number, ...words] = title.split(" ");
  const heading = useRise<HTMLHeadingElement>();
  return (
    <>
      {/* El lector de pantalla recibe siempre la cifra final, no la cuenta. */}
      <h2 ref={heading} aria-label={title} className="titulo mb-3">
        <Word>
          <span data-count className="tabular-nums">{number}</span>
        </Word>
        {words.map((word) => [" ", <Word key={word}>{word}</Word>])}
      </h2>
      <RiseText className={`max-w-[44ch] ${BODY}`}>{text}</RiseText>
    </>
  );
}
