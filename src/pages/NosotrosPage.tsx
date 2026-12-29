import { useLanguage } from "../context/useLanguage";
import PlantStory from "../story/PlantStory";
import Band from "../ui/Band";
import ClientLogos from "../ui/ClientLogos";
import ContactCall from "../ui/ContactCall";

const COLUMN_TITLE = "titulo mb-[clamp(1.75rem,5vh,3rem)] max-w-[14ch] text-[clamp(1.8rem,3.2vw,3.4rem)] text-noche";
const ROW = "grid grid-cols-[1fr_auto] items-baseline gap-x-6 gap-y-1 border-t border-noche/20 py-4 md:py-5";
const ROW_TITLE = "text-[clamp(1.2rem,1.9vw,1.8rem)] font-[680] tracking-[-0.02em]";

export default function NosotrosPage() {
  const { company, site } = useLanguage().copy;
  return (
    <>
      <PlantStory />
      {/* Por encima de la maqueta, que queda fija detrás. */}
      <div className="relative z-10">
        <section className="papel-claro grid gap-x-[clamp(2.5rem,7vw,8rem)] gap-y-[clamp(3rem,9vh,5rem)] px-margen py-[clamp(5rem,16vh,11rem)] text-tinta md:grid-cols-2">
          {[
            [company.missionTitle, company.mission],
            [company.visionTitle, company.vision],
          ].map(([title, text]) => (
            <div key={title}>
              <h2 className="titulo text-[clamp(2.4rem,6.2vw,7.4rem)] text-noche">{title}</h2>
              <p className="mt-[clamp(1rem,3vh,2rem)] max-w-[34ch] text-[clamp(1.2rem,1.75vw,1.9rem)] leading-[1.4]">{text}</p>
            </div>
          ))}
        </section>

        <section aria-labelledby="values" className="bg-noche px-margen py-[clamp(4rem,13vh,9rem)]">
          <h2 id="values" className="titulo mb-[clamp(1.75rem,5vh,3rem)] text-[clamp(1.4rem,2.1vw,2.4rem)]">{company.valuesTitle}</h2>
          <ul className="flex flex-wrap gap-x-[0.62em] gap-y-[0.12em] text-[clamp(2.1rem,6vw,7.2rem)] leading-[1.12] font-[700] tracking-[-0.04em] font-stretch-[118%] compact:flex-col">
            {company.values.map((value) => <li key={value}>{value}</li>)}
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
      </div>
    </>
  );
}
