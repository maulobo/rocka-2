import { useEffect, useRef, useState, type ReactElement } from "react";
import { useSearchParams } from "react-router-dom";
import { parseTipo } from "../lib/parseTipo";
import { buildWhatsAppUrl, initialWizardData, type TipoEquipo, type WizardData } from "../lib/wizardWhatsapp";
import { FormButton, Sheet } from "../ui/form";
import MessageReady from "../ui/MessageReady";
import {
  StepBombaEspecs,
  StepCisternaEspecs,
  StepDatos,
  StepPiletaConfig,
  StepPiletaEspecs,
  StepPiletaFinales,
  StepTipoEquipo,
  type SetFn,
} from "./wizard/steps";
import { validateStep } from "./wizard/validateStep";

type Step = { label: string; title: string; Body: (props: { data: WizardData; set: SetFn }) => ReactElement };

const TIPO: Step = { label: "Equipo", title: "¿Qué necesitás?", Body: StepTipoEquipo };
const DATOS: Step = { label: "Tus datos", title: "Datos de contacto", Body: StepDatos };
const specs = (Body: Step["Body"]): Step => ({ label: "Especificaciones", title: "Especificaciones técnicas", Body });

const STEPS: Record<TipoEquipo, Step[]> = {
  piletas: [
    TIPO,
    DATOS,
    specs(StepPiletaEspecs),
    { label: "Configuración", title: "Configuración del equipo", Body: StepPiletaConfig },
    { label: "Detalles finales", title: "Detalles finales", Body: StepPiletaFinales },
  ],
  bombas: [TIPO, DATOS, specs(StepBombaEspecs)],
  cisternas: [TIPO, DATOS, specs(StepCisternaEspecs)],
};

const DRAWING: Record<TipoEquipo, string> = {
  piletas: "pileta-acumulacion",
  bombas: "bomba",
  cisternas: "cisterna-gasoil",
};

/** Pedido de equipo por pasos. Está solo en español, como el mensaje que arma. */
export default function ConsultaWizard() {
  const [params] = useSearchParams();
  const [data, setData] = useState<WizardData>(() => ({ ...initialWizardData, tipo: parseTipo(params.get("tipo")) }));
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [url, setUrl] = useState<string | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const steps = data.tipo ? STEPS[data.tipo] : [TIPO, DATOS];
  const { title: heading, Body } = steps[step];
  const last = !!data.tipo && step === steps.length - 1;

  useEffect(() => {
    if (!moved.current) return;
    title.current?.focus({ preventScroll: true });
    title.current?.scrollIntoView({ block: "center" });
  }, [step]);

  const set: SetFn = (key, value) =>
    setData((prev) =>
      // Al cambiar de equipo, lo elegido para el anterior ya no sirve.
      key === "tipo" && value !== prev.tipo
        ? { ...initialWizardData, tipo: value as TipoEquipo, servicio: prev.servicio }
        : { ...prev, [key]: value },
    );

  function goTo(target: number) {
    moved.current = true;
    setErrors([]);
    setStep(target);
  }

  function next() {
    const missing = validateStep(step, data);
    if (missing.length) {
      setErrors(missing);
      return;
    }
    if (!last) {
      goTo(step + 1);
      return;
    }
    const link = buildWhatsAppUrl(data);
    setErrors([]);
    window.open(link, "_blank", "noopener");
    setUrl(link);
  }

  function restart() {
    setData(initialWizardData);
    setUrl(null);
    goTo(0);
  }

  return (
    <div className="grid items-start gap-x-[clamp(2rem,5vw,6rem)] gap-y-8 lg:grid-cols-[1fr_2.1fr]">
      <div className="lg:sticky lg:top-28">
        <ol aria-label="Pasos" className="flex flex-wrap gap-x-6 gap-y-1 lg:flex-col lg:gap-y-2.5">
          {steps.map(({ label }, i) => (
            <li key={label} aria-current={i === step && !url ? "step" : undefined} className="group/step">
              <button
                type="button"
                disabled={i >= step || !!url}
                onClick={() => goTo(i)}
                className="py-1 text-left font-[650] text-bruma underline-offset-4 enabled:text-tiza enabled:hover:underline group-aria-[current=step]/step:text-tiza group-aria-[current=step]/step:underline group-aria-[current=step]/step:decoration-rojo group-aria-[current=step]/step:decoration-3"
              >
                <span className="tabular-nums">{i + 1}.</span> {label}
              </button>
            </li>
          ))}
        </ol>
        {data.tipo && (
          <img
            src={`/equipment/${DRAWING[data.tipo]}-solid.webp`}
            alt=""
            width={960}
            height={720}
            className="mt-8 hidden w-full max-w-[24rem] lg:block"
          />
        )}
      </div>

      <Sheet>
        {url ? (
          <MessageReady url={url}>
            <FormButton variant="quiet" onClick={() => setUrl(null)}>Corregir el pedido</FormButton>
            <FormButton variant="quiet" onClick={restart}>Empezar otro</FormButton>
          </MessageReady>
        ) : (
          <form
            noValidate
            onSubmit={(event) => {
              event.preventDefault();
              next();
            }}
          >
            <h2 ref={title} tabIndex={-1} className="titulo mb-8 text-[clamp(1.7rem,3vw,3rem)] outline-none">
              {heading}
            </h2>
            <Body data={data} set={set} />
            {errors.length > 0 && (
              <div role="alert" className="mt-7 border-l-4 border-[#b3141f] py-1 pl-4 font-medium text-[#b3141f]">
                <ul className="space-y-1">
                  {errors.map((error) => (
                    <li key={error}>{error}</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="mt-9 flex flex-wrap-reverse items-center justify-between gap-x-4 gap-y-2">
              <FormButton variant="quiet" disabled={step === 0} onClick={() => goTo(step - 1)}>Anterior</FormButton>
              <FormButton type="submit">{last ? "Preparar mensaje de WhatsApp" : "Siguiente"}</FormButton>
            </div>
          </form>
        )}
      </Sheet>
    </div>
  );
}
