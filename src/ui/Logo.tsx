import { LOGO_ACCENT, LOGO_BASE, LOGO_BLUE, LOGO_RED } from "../data/logo";

/**
 * Isotipo y nombre con los colores originales, sobre una pestaña blanca cortada con la diagonal del logo:
 * el azul de la marca no se distingue sobre el grafito ni sobre el azul del sitio.
 * `className` lleva el alto y el aire de cada lugar.
 */
export default function Logo({ className = "py-3 pl-4" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 bg-tiza pr-13 text-[1.45rem] leading-none font-[760] tracking-[-0.02em] text-tinta font-stretch-[125%] [clip-path:polygon(0_0,calc(100%-2.6rem)_0,100%_100%,0_100%)] ${className}`}
    >
      <svg viewBox="0 0 800 565" aria-hidden="true" className="h-[1.6rem] w-auto">
        <path fill={LOGO_BLUE} d={LOGO_BASE} />
        <path fill={LOGO_RED} d={LOGO_ACCENT} />
      </svg>
      ROLCKA
    </span>
  );
}
