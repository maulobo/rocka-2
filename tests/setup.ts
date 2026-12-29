import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

beforeEach(() => {
  localStorage.clear();
  document.documentElement.lang = "";
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// jsdom no trae matchMedia: se comporta como una computadora con mouse y sin preferencias.
window.matchMedia ??= (query: string) =>
  ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;

// jsdom tampoco desplaza la página.
Element.prototype.scrollIntoView ??= () => {};

// Ni avisa qué quedó a la vista: nunca entra nada en pantalla.
window.IntersectionObserver ??= class {
  observe() {}
  disconnect() {}
} as unknown as typeof IntersectionObserver;
