import { useEffect } from "react";
import { useLanguage } from "../context/useLanguage";
import pages from "../data/pages.json";
import { SITE } from "../data/site";

function tag(selector: string, create: () => HTMLElement): HTMLElement {
  return document.head.querySelector<HTMLElement>(selector) ?? document.head.appendChild(create());
}

function meta(name: string): HTMLElement {
  return tag(`meta[name="${name}"]`, () => Object.assign(document.createElement("meta"), { name }));
}

/** Mantiene título, descripción y canonical al navegar. La carga directa ya los trae en el HTML. */
export function usePageMeta(path: string): void {
  const { lang, copy } = useLanguage();
  useEffect(() => {
    const clean = path.replace(/\/+$/, "") || "/";
    const page = pages.find((p) => p.path === clean);
    document.title = page ? page[lang].title : copy.notFound.metaTitle;
    meta("robots").setAttribute("content", page ? "index, follow" : "noindex");
    if (!page) return;
    meta("description").setAttribute("content", page[lang].description);
    tag('link[rel="canonical"]', () => Object.assign(document.createElement("link"), { rel: "canonical" }))
      .setAttribute("href", SITE.url + clean);
  }, [path, lang, copy]);
}
