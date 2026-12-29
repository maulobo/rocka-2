import { useLanguage } from "../context/useLanguage";
import { SITE, whatsappUrl } from "../data/site";
import Logo from "./Logo";
import SiteLink from "./SiteLink";

const LINK = "inline-block py-1 underline-offset-4 hover:underline";

export default function Footer() {
  const { nav, footer, home } = useLanguage().copy.site;
  return (
    <footer className="relative z-10 bg-noche px-margen pt-[clamp(3.5rem,9vh,6rem)] pb-8">
      <div className="grid gap-x-12 gap-y-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <SiteLink to="/" aria-label={home} className="-ml-margen inline-block">
            <Logo className="py-4 pl-margen" />
          </SiteLink>
          <p className="mt-5 max-w-[30ch] text-bruma">
            {footer.tagline} {footer.place}.
          </p>
        </div>
        <div>
          <h2 className="mb-3 font-[650]">{footer.write}</h2>
          <ul className="text-bruma">
            <li><a className={LINK} href={whatsappUrl()} target="_blank" rel="noreferrer">{SITE.phoneLabel}</a></li>
            <li><a className={LINK} href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            <li><a className={LINK} href={SITE.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 font-[650]">{footer.explore}</h2>
          <ul className="text-bruma">
            <li><SiteLink className={LINK} to="/servicios">{nav.services}</SiteLink></li>
            <li><SiteLink className={LINK} to="/servicios/alquiler">{nav.equipment}</SiteLink></li>
            <li><SiteLink className={LINK} to="/nosotros">{nav.company}</SiteLink></li>
            <li><SiteLink className={LINK} to="/consulta">{footer.order}</SiteLink></li>
            <li><SiteLink className={LINK} to="/links">{footer.links}</SiteLink></li>
          </ul>
        </div>
      </div>
      <p className="mt-16 text-[0.95rem] text-bruma">{footer.rights}</p>
    </footer>
  );
}
