import { useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { en } from "../i18n/en";
import { es } from "../i18n/es";
import { LanguageContext, type Lang } from "./useLanguage";

const STORAGE_KEY = "rolcka-lang";
const COPY = { es, en };

// En navegación privada el almacenamiento puede lanzar: el idioma funciona igual, sin recordarse.
function readStored(): Lang {
  try {
    return localStorage.getItem(STORAGE_KEY) === "en" ? "en" : "es";
  } catch {
    return "es";
  }
}

function store(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch {
    /* sin almacenamiento */
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(readStored);

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    store(lang);
  }, [lang]);

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang((prev) => (prev === "es" ? "en" : "es")),
      copy: COPY[lang],
    }),
    [lang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
