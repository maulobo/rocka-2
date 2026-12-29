import { useEffect, useLayoutEffect } from "react";
import { Outlet, ScrollRestoration, useLocation, useSearchParams } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { loadAhead } from "../lib/loadAhead";
import { settleScroll } from "../lib/smoothScroll";
import { usePageMeta } from "../lib/usePageMeta";
import Footer from "./Footer";
import Nav from "./Nav";

/** `?lang=en` llega desde las direcciones viejas en inglés: se aplica y se saca de la dirección. */
function useLangParam() {
  const { setLang } = useLanguage();
  const [params, setParams] = useSearchParams();
  const wanted = params.get("lang");
  useLayoutEffect(() => {
    if (!wanted) return;
    if (wanted === "en" || wanted === "es") setLang(wanted);
    setParams((prev) => { prev.delete("lang"); return prev; }, { replace: true });
  }, [wanted, setLang, setParams]);
}

export default function Layout({ bare = false }: { bare?: boolean }) {
  const { copy } = useLanguage();
  const { pathname } = useLocation();
  usePageMeta(pathname);
  useLangParam();
  useEffect(settleScroll, [pathname]);
  useEffect(loadAhead, [pathname]);
  return (
    <>
      <a
        href="#contenido"
        className="fixed top-3 left-3 z-50 -translate-y-20 bg-rojo px-4 py-3 font-[650] text-tiza focus:translate-y-0"
      >
        {copy.site.skip}
      </a>
      {!bare && <Nav />}
      <main id="contenido" tabIndex={-1} className="outline-none">
        <Outlet />
      </main>
      {!bare && <Footer />}
      <ScrollRestoration />
    </>
  );
}
