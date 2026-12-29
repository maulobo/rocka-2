import { useLanguage } from "../context/useLanguage";
import Band from "../ui/Band";
import ClientLogos from "../ui/ClientLogos";
import ContactCall from "../ui/ContactCall";
import Photo from "../ui/Photo";
import { RiseText, RiseTitle } from "../ui/Rise";
import ShedDrawing from "../ui/ShedDrawing";

const COLUMN_TITLE = "mb-[clamp(1.75rem,5vh,3rem)] max-w-[20ch] text-noche";
const ROW = "grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-noche/20 py-4 md:py-5";

/** Las fotos no son de esos años: hay que pedirlas (la lista está en docs/rolcka-fuentes.md). De las naves no hay ninguna. */
const MOMENTS = [
  { id: "arranque", photo: "camion", shape: "wide" },
  { id: "taller", photo: "casco", shape: "half" },
  { id: "entrega", photo: "pileta", shape: "half" },
  { id: "naves", photo: null, shape: undefined },
] as const;

export default function NosotrosPage() {
  const { company, site } = useLanguage().copy;
  return (
    <>
      <header className="relative h-svh min-h-[20rem] overflow-hidden">
        <Photo name="taller" alt={company.photoAlt} priority className="absolute inset-0 size-full" />
        <div className="absolute inset-0 bg-linear-to-t from-plano/95 via-plano/45 via-45% to-plano/25" />
        <div className="absolute inset-x-margen bottom-[clamp(1.75rem,8svh,5rem)] grid items-end gap-x-16 gap-y-3 md:grid-cols-[1fr_minmax(0,30rem)]">
          <RiseTitle as="h1" text={company.opening.title} />
          <RiseText className="max-w-[52ch]">{company.opening.text}</RiseText>
        </div>
      </header>

      <section aria-label={company.storyLabel}>
        <ol>
          {MOMENTS.map(({ id, photo, shape }) => {
            const { mark, title, text } = company.moments[id];
            return (
              <li key={id} className="grid grid-cols-[minmax(0,5fr)_minmax(0,8fr)] odd:bg-plano even:bg-noche compact:grid-cols-1">
                <div className="self-center py-[clamp(2.5rem,7vh,5rem)] pr-[clamp(1.5rem,4vw,5rem)] pl-margen compact:pt-6 compact:pb-12">
                  <h2>
                    <RiseTitle as="span" text={mark} className="block" />{" "}
                    <RiseText as="span" size="subtitulo" className="mt-1.5 block">{title}</RiseText>
                  </h2>
                  <RiseText className="mt-3 max-w-[36ch] text-bruma">{text}</RiseText>
                </div>
                {/* En pantallas angostas la foto va arriba de su texto. */}
                <div className="h-[clamp(20rem,72svh,44rem)] compact:order-first compact:aspect-8/5 compact:h-auto">
                  {photo ? (
                    <Photo name={photo} shape={shape} compact="mini" alt={company.photos[photo]} className="size-full" />
                  ) : (
                    <div className="grid size-full place-items-center p-[clamp(1.5rem,5vw,5rem)]">
                      <ShedDrawing still className="max-h-full w-full max-w-[44rem]" />
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <div className="grid gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-[clamp(2.5rem,7vh,4rem)] bg-tiza px-margen pt-[clamp(4rem,13vh,9rem)] text-tinta md:grid-cols-2">
        {[
          [company.missionTitle, company.mission],
          [company.visionTitle, company.vision],
        ].map(([title, text]) => (
          <section key={title}>
            <RiseTitle text={title} className="text-noche" />
            <RiseText className="mt-3 max-w-[46ch]">{text}</RiseText>
          </section>
        ))}
        <section aria-labelledby="values" className="md:col-span-2">
          <RiseTitle id="values" text={company.valuesTitle} className="text-noche" />
          <ul className="subtitulo mt-5 flex flex-wrap gap-x-[clamp(1.25rem,2.4vw,2.5rem)] gap-y-2 text-noche">
            {company.values.map((value) => <li key={value}>{value}</li>)}
          </ul>
        </section>
      </div>

      <div className="grid gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-16 bg-tiza px-margen py-[clamp(4rem,13vh,9rem)] text-tinta lg:grid-cols-2">
        <section aria-labelledby="certs">
          <RiseTitle id="certs" text={company.certsTitle} className={COLUMN_TITLE} />
          <ul>
            {company.certs.map(({ title, text, status, active }) => (
              <li key={title} className={ROW}>
                <h3 className="subtitulo">{title}</h3>
                <p className={`font-[650] ${active ? "text-noche" : "text-tinta/75"}`}>{status}</p>
                <p className="col-span-2 text-tinta/80">{text}</p>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="circles">
          <RiseTitle id="circles" text={company.circlesTitle} className={COLUMN_TITLE} />
          <ul>
            {company.circles.map(({ title, text }) => (
              <li key={title} className={ROW}>
                <h3 className="subtitulo">{title}</h3>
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
