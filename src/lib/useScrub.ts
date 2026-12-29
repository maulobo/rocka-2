import { useEffect, useRef, type RefObject } from "react";
import { range } from "./math";
import { isSmooth } from "./smoothScroll";
import { watchVisible } from "./watchVisible";

/** Qué tan rápido se alcanza al scroll, para que la rueda del mouse no se vea a saltos. Con Lenis ya viene suavizado. */
const followRate = () => (isSmooth() ? 20 : 10);

/** Avance de una sección más alta que la pantalla: 0 cuando llega arriba, 1 cuando se ve su final. */
const pinned = ({ top, height }: DOMRect) => range(-top, 0, height - window.innerHeight);

/** Avance de algo que se dibuja a medida que sube: la punta va siempre a tres cuartos de pantalla. */
export const trailing = ({ top, height }: DOMRect) => range(window.innerHeight * 0.75 - top, 0, height);

/**
 * Llama a `show` con el avance (0 a 1) de una sección mientras se la ve.
 * Va por afuera de React: un render por cuadro sería desperdicio.
 */
export function useScrub(
  section: RefObject<HTMLElement | null>,
  show: (progress: number) => void,
  measure: (rect: DOMRect) => number = pinned,
) {
  const latest = useRef(show);
  useEffect(() => {
    latest.current = show;
  });

  useEffect(() => {
    const element = section.current!;
    let request = 0;
    let previous = 0;
    let progress = -1;

    const follow = (now: number) => {
      request = requestAnimationFrame(follow);
      const goal = measure(element.getBoundingClientRect());
      const elapsed = Math.min(0.05, (now - previous) / 1000);
      previous = now;
      if (goal === progress) return;
      if (progress < 0) progress = goal;
      progress += (goal - progress) * (1 - Math.exp(-elapsed * followRate()));
      if (Math.abs(goal - progress) < 0.0005) progress = goal;
      latest.current(progress);
    };

    const unwatch = watchVisible(element, (visible) => {
      cancelAnimationFrame(request);
      if (visible) {
        request = requestAnimationFrame(follow);
      } else if (progress >= 0) {
        // Con un scroll muy rápido se va de pantalla antes de alcanzarlo: queda donde corresponde.
        progress = measure(element.getBoundingClientRect());
        latest.current(progress);
      }
    });
    return () => {
      cancelAnimationFrame(request);
      unwatch();
    };
  }, [section, measure]);
}
