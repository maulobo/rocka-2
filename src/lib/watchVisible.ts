/**
 * Avisa cuando un elemento entra o sale de la pantalla. Devuelve cómo dejar de mirar.
 * El navegador puede juntar varios avisos en una llamada, del más viejo al más nuevo: vale el último.
 */
export function watchVisible(element: Element, onChange: (visible: boolean) => void, options?: IntersectionObserverInit) {
  const observer = new IntersectionObserver((entries) => onChange(entries.at(-1)!.isIntersecting), options);
  observer.observe(element);
  return () => observer.disconnect();
}
