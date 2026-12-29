import type Lenis from "lenis";

/** Solo con mouse o panel táctil: en el celular el scroll del sistema ya es suave. */
const WANTED = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

let lenis: Lenis | null = null;

/** Se baja aparte, cuando la página ya se ve. */
export async function startSmoothScroll() {
  if (lenis || !window.matchMedia(WANTED).matches) return;
  const { default: Scroller } = await import("lenis");
  lenis ??= new Scroller({
    autoRaf: true,
    lerp: 0.12,
    // Estos tienen su propio scroll.
    prevent: (node) => node.matches("textarea, select, dialog"),
  });
}

export const isSmooth = () => lenis !== null;

/** Corta el envión: al cambiar de página, el scroll queda donde lo dejó el navegador. */
export function settleScroll() {
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true });
}
