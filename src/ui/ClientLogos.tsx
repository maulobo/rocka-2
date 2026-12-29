import { useLanguage } from "../context/useLanguage";
import { CLIENTS } from "../data/clients";

/** Logos en una sola tinta, para que convivan sobre cualquier fondo. */
export default function ClientLogos({ tone = "light" }: { tone?: "light" | "dark" }) {
  const { copy } = useLanguage();
  return (
    <ul
      aria-label={copy.site.clients}
      className="grid grid-cols-[repeat(auto-fit,minmax(8.5rem,1fr))] items-center gap-x-7 gap-y-3"
    >
      {CLIENTS.map(({ name, logo }) => (
        <li key={name} className="flex h-22 items-center justify-center">
          {logo ? (
            <img
              src={logo}
              alt={name}
              loading="lazy"
              className={`max-h-full w-full object-contain ${tone === "light" ? "brightness-0 invert" : "brightness-0"}`}
            />
          ) : (
            <span className={`text-center text-[1.3rem] ${tone === "light" ? "text-white" : "text-black"} font-[720] tracking-[-0.02em] font-stretch-[112%]`}>{name}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
