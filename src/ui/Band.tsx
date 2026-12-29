import { useId, type ReactNode } from "react";

const TONES = {
  plano: "bg-plano text-tiza",
  noche: "bg-noche text-tiza",
  tiza: "bg-tiza text-tinta",
} as const;

type Props = { title?: string; tone?: keyof typeof TONES; className?: string; children: ReactNode };

/** Franja de página a todo el ancho. Con título, es una región con nombre. */
export default function Band({ title, tone = "plano", className = "", children }: Props) {
  const id = useId();
  return (
    <section
      aria-labelledby={title && id}
      className={`px-margen py-[clamp(4rem,11vh,8rem)] ${TONES[tone]} ${className}`}
    >
      {title && (
        <h2 id={id} className="titulo mb-[clamp(1.75rem,5vh,3rem)] max-w-[24ch]">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}
