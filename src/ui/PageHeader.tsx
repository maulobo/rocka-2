import type { ReactNode } from "react";

type Props = { title: string; lead: string; children?: ReactNode };

export default function PageHeader({ title, lead, children }: Props) {
  return (
    <header className="papel-plano px-margen pt-[clamp(8.5rem,22vh,13rem)] pb-[clamp(3rem,9vh,6rem)]">
      <h1 className="titulo max-w-[15ch] text-[clamp(2.35rem,7.4vw,7.6rem)]">{title}</h1>
      <p className="mt-[clamp(1.5rem,4vh,2.75rem)] max-w-[52ch] text-[clamp(1.05rem,1.4vw,1.35rem)] text-bruma">{lead}</p>
      {children && <div className="mt-9">{children}</div>}
    </header>
  );
}
