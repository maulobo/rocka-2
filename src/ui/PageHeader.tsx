import type { ReactNode } from "react";

type Props = { title: string; lead: string; children?: ReactNode };

export default function PageHeader({ title, lead, children }: Props) {
  return (
    <header className="papel-plano px-margen pt-[clamp(8rem,19vh,11rem)] pb-[clamp(2.5rem,7vh,4.5rem)]">
      <h1 className="titulo max-w-[24ch]">{title}</h1>
      <p className="cuerpo mt-[clamp(0.9rem,2.2vh,1.4rem)] max-w-[60ch] text-bruma">{lead}</p>
      {children && <div className="mt-9">{children}</div>}
    </header>
  );
}
