import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import Button from "./Button";
import Logo from "./Logo";

type BarState = "clear" | "solid" | "hidden";

/** La barra se va al bajar y vuelve al subir. Sobre la historia 3D queda siempre, transparente. */
function useBarState(pathname: string): BarState {
  const [state, setState] = useState<BarState>("clear");
  useEffect(() => {
    let last = window.scrollY;
    const update = (goingDown: boolean) => {
      last = window.scrollY;
      const story = document.querySelector("[data-story]:not([data-story='stills'])");
      const overStory = !!story && story.getBoundingClientRect().bottom > 80;
      if (last < 40 || overStory) setState("clear");
      else setState(goingDown ? "hidden" : "solid");
    };
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) >= 4 || y <= 8) update(y > last);
    };
    // Al recargar o volver atrás, la página puede abrir ya scrolleada.
    const first = requestAnimationFrame(() => update(false));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(first);
      window.removeEventListener("scroll", onScroll);
    };
  }, [pathname]);
  return state;
}

const BAR: Record<BarState, string> = {
  clear: "sobre-claro:text-noche sobre-claro:[&_:focus-visible]:outline-noche",
  solid: "bg-plano",
  hidden: "-translate-y-full focus-within:translate-y-0 focus-within:bg-plano",
};

export default function Nav() {
  const { copy, toggleLang, lang } = useLanguage();
  const { nav, home } = copy.site;
  const { pathname } = useLocation();
  const state = useBarState(pathname);
  const menu = useRef<HTMLDialogElement>(null);

  const links = [
    { to: "/servicios", label: nav.services },
    { to: "/servicios/alquiler", label: nav.equipment },
    { to: "/nosotros", label: nav.company },
  ];
  // "Equipos" vive dentro de /servicios: solo se marca uno de los dos.
  const current = (to: string) =>
    to === "/servicios" ? pathname.startsWith(to) && pathname !== "/servicios/alquiler" : pathname === to;
  const other = lang === "es" ? "en" : "es";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 flex items-center gap-8 px-margen py-4 transition-[translate,background-color] duration-300 md:py-5 ${BAR[state]}`}
    >
      <Link to="/" aria-label={home} className="-my-4 -ml-margen mr-auto self-stretch md:-my-5">
        <Logo className="h-full pl-margen" />
      </Link>

      <nav aria-label={nav.label} className="hidden items-center gap-5 md:flex lg:gap-8">
        {links.map(({ to, label }) => (
          <Link
            key={to}
            to={to}
            aria-current={current(to) ? "page" : undefined}
            className="py-2 font-medium decoration-2 underline-offset-[0.4em] hover:underline aria-[current=page]:underline aria-[current=page]:decoration-rojo"
          >
            {label}
          </Link>
        ))}
        <button
          type="button"
          lang={other}
          onClick={toggleLang}
          className="py-2 font-medium text-current/80 decoration-2 underline-offset-[0.4em] hover:underline"
        >
          {nav.switchLang}
        </button>
        <Button to="/contacto" className="sobre-claro:hover:bg-noche sobre-claro:hover:text-tiza">{nav.contact}</Button>
      </nav>

      <button
        type="button"
        onClick={() => menu.current?.showModal()}
        className="-mr-2 px-2 py-2.5 font-[650] md:hidden"
      >
        {nav.menu}
      </button>

      <dialog
        ref={menu}
        aria-label={nav.menu}
        className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-rojo px-margen py-4 text-tiza open:flex"
      >
        <div className="flex items-center justify-between">
          <span className="-my-4 -ml-margen self-stretch">
            <Logo className="h-full pl-margen" />
          </span>
          <button type="button" onClick={() => menu.current?.close()} className="-mr-2 px-2 py-2.5 font-[650]">
            {nav.close}
          </button>
        </div>
        <ul className="mt-auto flex flex-col gap-3 pb-10">
          {[...links, { to: "/contacto", label: nav.contact }].map(({ to, label }) => (
            <li key={to}>
              <Link to={to} onClick={() => menu.current?.close()} className="titulo block py-1 text-[clamp(2.2rem,12vw,4rem)]">
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <button type="button" lang={other} onClick={toggleLang} className="self-start py-3 font-[650] underline underline-offset-4">
          {nav.switchLang}
        </button>
      </dialog>
    </header>
  );
}
