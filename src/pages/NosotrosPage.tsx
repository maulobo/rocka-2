import { useLanguage } from "../context/useLanguage";
import Band from "../ui/Band";
import ClientLogos from "../ui/ClientLogos";
import ContactCall from "../ui/ContactCall";

const COLUMN_TITLE = "titulo mb-[clamp(1.75rem,5vh,3rem)] max-w-[20ch] text-noche";
const ROW = "grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-noche/20 py-4 md:py-5";
const ROW_TITLE = "subtitulo";

const MOMENTS = ["arranque", "taller", "entrega", "naves"] as const;

export default function NosotrosPage() {
  const { company, site } = useLanguage().copy;
  return (
    <>
      {/* La maqueta es una imagen fija: la dibuja `pnpm stills` con las piezas de src/scene/plant.ts. */}
      <header
        data-light
        className="flex h-svh min-h-[20rem] flex-col bg-[radial-gradient(90%_90%_at_62%_40%,var(--color-tiza),var(--color-cielo)_75%)] pt-[4.7rem] md:pt-[5.4rem] acostado:flex-row-reverse acostado:items-end"
      >
        <picture className="min-h-0 flex-1 acostado:h-full">
          <source media="(max-width: 759px), (orientation: portrait)" srcSet="/planta/portada-tall.webp" />
          <img src="/planta/portada-wide.webp" alt={company.plantAlt} fetchPriority="high" className="size-full object-contain" />
        </picture>
        <div className="px-margen pt-[clamp(0.75rem,2svh,1.5rem)] pb-[clamp(1.5rem,6svh,4.5rem)] text-noche acostado:w-[46%] acostado:pr-0">
          <h1 className="titulo">
            {company.opening.title.map((line) => (
              <span key={line} className="block">{line} </span>
            ))}
          </h1>
          <p className="cuerpo mt-3 max-w-[52ch] text-tinta">
            {company.opening.text}
          </p>
        </div>
      </header>

      <section aria-label={company.storyLabel} className="bg-tiza px-margen py-[clamp(4rem,13vh,9rem)] text-tinta">
        {/* Siempre la misma placa, vista desde el mismo lugar: lo que cambia es cuánto la llena la empresa. */}
        <ol className="grid gap-x-[clamp(2rem,5vw,6rem)] gap-y-[clamp(3.5rem,11vh,8rem)] md:grid-cols-2">
          {MOMENTS.map((id) => {
            const { mark, title, text, alt } = company.moments[id];
            return (
              <li key={id}>
                <img src={`/planta/${id}.webp`} alt={alt} width={1200} height={760} loading="lazy" className="h-auto w-full" />
                <h2 className="mt-[clamp(0.75rem,2vh,1.5rem)]">
                  <span className="titulo block text-rojo">{mark}</span>{" "}
                  <span className="subtitulo mt-1 block text-noche">{title}</span>
                </h2>
                <p className="cuerpo mt-2 max-w-[44ch]">{text}</p>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="papel-claro grid gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-[clamp(3rem,9vh,5rem)] px-margen py-[clamp(4rem,12vh,8rem)] text-tinta md:grid-cols-2">
        {[
          [company.missionTitle, company.mission],
          [company.visionTitle, company.vision],
        ].map(([title, text]) => (
          <div key={title}>
            <h2 className="titulo text-noche">{title}</h2>
            <p className="cuerpo mt-3 max-w-[50ch]">{text}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="values" className="bg-noche px-margen py-[clamp(4rem,13vh,9rem)]">
        <h2 id="values" className="titulo mb-[clamp(1.5rem,4vh,2.5rem)]">{company.valuesTitle}</h2>
        <ul className="subtitulo grid grid-cols-2 gap-x-[clamp(1.25rem,5vw,6rem)] sm:grid-cols-3">
          {company.values.map((value) => <li key={value} className="border-t border-tiza/30 py-[clamp(0.9rem,2.4vh,1.5rem)] wrap-anywhere">{value}</li>)}
        </ul>
      </section>

      <div className="grid gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-16 bg-tiza px-margen py-[clamp(4rem,13vh,9rem)] text-tinta lg:grid-cols-2">
        <section aria-labelledby="certs">
          <h2 id="certs" className={COLUMN_TITLE}>{company.certsTitle}</h2>
          <ul>
            {company.certs.map(({ title, text, status, active }) => (
              <li key={title} className={ROW}>
                <h3 className={ROW_TITLE}>{title}</h3>
                <p className={`font-[650] ${active ? "text-noche" : "text-tinta/75"}`}>{status}</p>
                <p className="col-span-2 text-tinta/80">{text}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="circles">
          <h2 id="circles" className={COLUMN_TITLE}>{company.circlesTitle}</h2>
          <ul>
            {company.circles.map(({ title, text }) => (
              <li key={title} className={ROW}>
                <h3 className={ROW_TITLE}>{title}</h3>
                <p className="col-span-2 text-tinta/80">{text}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Band title={site.clients} tone="tiza" className="pt-0! [&_h2]:text-noche">
        <ClientLogos tone="dark" />
      </Band>
      <ContactCall />
    </>
  );
}
