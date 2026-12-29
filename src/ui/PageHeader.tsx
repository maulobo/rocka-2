import type { ReactNode } from "react";
import { RiseText, RiseTitle } from "./Rise";

type Props = { title: string; lead: string; children?: ReactNode };

export default function PageHeader({ title, lead, children }: Props) {
  return (
    <header className="papel-plano px-margen pt-[clamp(8rem,19vh,11rem)] pb-[clamp(2.5rem,7vh,4.5rem)]">
      <RiseTitle as="h1" text={title} className="max-w-[24ch]" />
      <RiseText className="mt-[clamp(0.9rem,2.2vh,1.4rem)] max-w-[60ch] text-bruma">{lead}</RiseText>
      {children && <div className="mt-9">{children}</div>}
    </header>
  );
}
