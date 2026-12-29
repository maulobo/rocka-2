import { useEffect, useRef } from "react";
import { revealed } from "./loader";
import { pageArriving, prefersReducedMotion } from "./motion";
import { watchVisible } from "./watchVisible";

/** Palabras a menos de estos píxeles de altura están en el mismo renglón. */
const SAME_LINE = 4;

/** Hace subir los títulos y textos de `element`, renglón por renglón. Los estilos están en src/index.css. */
export async function raise(element: HTMLElement) {
  element.dataset.sube = "espera";
  await revealed;
  await pageArriving();
  // Mientras esperaba, la historia pudo haber pasado a otro paso.
  if (element.dataset.sube !== "espera") return;
  let line = -1;
  let previous = -Infinity;
  for (const word of element.querySelectorAll<HTMLElement>("[data-palabra]")) {
    const { top } = word.getBoundingClientRect();
    if (Math.abs(top - previous) > SAME_LINE) line++;
    previous = top;
    word.style.setProperty("--renglon", String(line));
  }
  element.dataset.sube = "si";
}

/** Los vuelve a esconder, para que suban de nuevo la próxima vez. */
export function lower(element: HTMLElement) {
  delete element.dataset.sube;
}

/**
 * Sube una sola vez, al quedar a la vista. Dentro de `data-guiado` no hace nada: ahí manda el scroll.
 * `inset`: cuántos píxeles tiene que haber entrado en la pantalla.
 */
export function useRise<T extends HTMLElement>(inset = 0) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current!;
    if (prefersReducedMotion() || element.closest("[data-guiado]")) return;
    // Lo que abre la página puede estar contra el borde de abajo: le alcanza con asomar.
    const opening = element.getBoundingClientRect().top + window.scrollY < window.innerHeight;
    const unwatch = watchVisible(
      element,
      (visible) => {
        if (!visible) return;
        unwatch();
        void raise(element);
      },
      { rootMargin: `0px 0px ${opening ? 0 : -inset}px 0px` },
    );
    return unwatch;
  }, [inset]);
  return ref;
}
