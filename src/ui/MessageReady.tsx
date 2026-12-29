import { useEffect, useRef, type ReactNode } from "react";
import { useLanguage } from "../context/useLanguage";

/** El mensaje se armó, pero lo manda la persona desde WhatsApp. El link queda por si se bloqueó la ventana. */
export default function MessageReady({ url, children }: { url: string; children: ReactNode }) {
  const { contact } = useLanguage().copy;
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current!.focus(), []);
  return (
    <div>
      <h2 ref={title} tabIndex={-1} className="titulo text-[clamp(1.7rem,3vw,3rem)] outline-none">
        {contact.readyTitle}
      </h2>
      <p className="mt-3 text-[1.15rem]">{contact.readyText}</p>
      <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-2">
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="rounded-[3px] bg-rojo px-5 py-3.5 font-[650] text-tiza transition-colors hover:bg-tinta hover:text-tiza focus-visible:outline-plano"
        >
          {contact.open}
        </a>
        {children}
      </div>
    </div>
  );
}
