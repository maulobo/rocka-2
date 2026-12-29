import { useLanguage } from "../context/useLanguage";
import { SITE, whatsappUrl } from "../data/site";
import Logo from "../ui/Logo";
import SiteLink from "../ui/SiteLink";

const ROW =
  "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-0.5 border-b-2 border-tiza/25 py-4 transition-colors hover:border-rojo";

export default function LinksPage() {
  const { links } = useLanguage().copy;
  const rows = [
    { label: links.whatsapp, value: SITE.linksPhoneLabel, href: whatsappUrl(undefined, SITE.linksWhatsapp) },
    { label: links.email, value: SITE.email, href: `mailto:${SITE.email}` },
    { label: links.jobs, value: SITE.hrEmail, href: `mailto:${SITE.hrEmail}` },
    { label: links.buying, value: SITE.buyingEmail, href: `mailto:${SITE.buyingEmail}` },
    { label: "LinkedIn", value: "Rolcka SRL", href: SITE.linkedin },
  ];
  return (
    <div className="papel-plano flex min-h-svh flex-col items-center justify-center px-margen py-12">
      <div className="w-full max-w-[30rem]">
        <h1 aria-label={links.title} className="text-[1.35em]">
          <Logo />
        </h1>
        <p className="mt-4 mb-8 text-bruma">{links.lead}</p>
        <ul>
          <li>
            <SiteLink to="/" className={ROW}>
              <span className="text-[1.15rem] font-[650]">{links.site}</span>
              <span className="text-bruma">rolcka.com</span>
            </SiteLink>
          </li>
          {rows.map(({ label, value, href }) => (
            <li key={label}>
              <a href={href} className={ROW} {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}>
                <span className="text-[1.15rem] font-[650]">{label}</span>
                <span className="text-bruma">{value}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
