export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Lo que está animando la transición entre páginas, si hay una en curso. */
const transitions = () =>
  document
    .getAnimations()
    .filter(({ effect }) => (effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition"));

/** Se cumple cuando termina la transición entre páginas. */
export const pageSettled = () => Promise.allSettled(transitions().map(({ finished }) => finished));

/** Cuándo la diagonal de la transición ya destapó la izquierda, donde van los títulos. */
const UNCOVERED = 430;

/** Se cumple cuando la página que entra ya se ve casi entera. */
export async function pageArriving() {
  const [transition] = transitions();
  if (!transition) return;
  await new Promise((resolve) => setTimeout(resolve, UNCOVERED - Number(transition.currentTime)));
}
