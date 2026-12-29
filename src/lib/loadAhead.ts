import { revealed } from "./loader";

/** Lo que se le deja de ventaja a lo que ya está en pantalla, y al 3D del inicio. */
const HEAD_START = 400;

/**
 * Pide todas las fotos de la página apenas se abre. Las que esperan a que llegues son las que después
 * aparecen tarde, y las tapadas por un corte el navegador ni las pide. Devuelve cómo cancelarlo.
 */
export function loadAhead() {
  let timer = 0;
  let cancelled = false;
  const saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!saving) {
    void revealed.then(() => {
      if (cancelled) return;
      timer = window.setTimeout(() => {
        for (const image of document.querySelectorAll<HTMLImageElement>("main img")) image.loading = "eager";
      }, HEAD_START);
    });
  }
  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}
