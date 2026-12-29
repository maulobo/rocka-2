import type { ReactNode, Ref } from "react";
import { useRise } from "../lib/rise";

/** Cuánto entra un título antes de subir. Chico, para que también suba el que queda quieto cerca del borde. */
const INSET = 64;

/** Una palabra que sube desde atrás de su renglón. */
export function Word({ children }: { children: ReactNode }) {
  return (
    <span data-palabra>
      <span>{children}</span>
    </span>
  );
}

type TitleProps = {
  as?: "h1" | "h2" | "h3" | "span" | "time";
  id?: string;
  /** Con una lista, cada texto va en su propio renglón. */
  text: string | readonly string[];
  className?: string;
};

/** Un título que sube renglón por renglón al llegar a él. */
export function RiseTitle({ as: Tag = "h2", text, className = "", id }: TitleProps) {
  const ref = useRise<HTMLElement>(INSET);
  return (
    <Tag ref={ref as Ref<never>} id={id} className={`titulo ${className}`}>
      {typeof text === "string"
        ? words(text)
        : text.map((line, i) => <span key={i} className="block">{words(line)} </span>)}
    </Tag>
  );
}

/** El espacio va suelto entre las palabras: así el texto se lee, se copia y se corta como siempre. */
const words = (text: string) =>
  text.split(" ").flatMap((word, i) => [i ? " " : "", <Word key={i}>{word}</Word>]);

type TextProps = { as?: "p" | "h3" | "span"; size?: "cuerpo" | "subtitulo"; className?: string; children: ReactNode };

/** El texto que acompaña a un título: aparece apenas después. */
export function RiseText({ as: Tag = "p", size = "cuerpo", className = "", children }: TextProps) {
  const ref = useRise<HTMLElement>();
  return (
    <Tag ref={ref as Ref<never>} className={`acompana ${size} ${className}`}>
      {children}
    </Tag>
  );
}
