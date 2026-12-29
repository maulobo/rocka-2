import { prefersReducedMotion } from "./motion";

/** Lo que tarda en retirarse, igual que en index.css. */
const LEAVE = 750;
/** Si las letras no llegan, la página se muestra igual. */
const LIMIT = 2500;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

let open: () => void;
/** Se cumple cuando el loader empieza a irse. Lo que se anima al entrar espera a este momento. */
export const revealed = new Promise<void>((resolve) => (open = resolve));

/** La línea de abajo no termina nunca: solo se espera al logo. */
const isLogo = ({ effect }: Animation) => (effect as KeyframeEffect).target instanceof SVGPathElement;

/** Retira el loader de index.html cuando el logo terminó de dibujarse y las letras están listas. */
export async function dismissLoader() {
  const loader = document.getElementById("loader");
  if (loader && !prefersReducedMotion()) {
    const drawing = loader
      .getAnimations({ subtree: true })
      .filter(isLogo)
      .map((animation) => animation.finished);
    await Promise.race([Promise.allSettled([...drawing, document.fonts.ready]), wait(LIMIT)]);
    loader.dataset.fuera = "";
    void wait(LEAVE).then(() => loader.remove());
  } else {
    loader?.remove();
  }
  open();
}
