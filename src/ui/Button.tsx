import type { ReactNode } from "react";
import { Link } from "react-router-dom";

const VARIANTS = {
  primary: "bg-rojo text-tiza hover:bg-tiza hover:text-tinta",
  ghost: "text-tiza ring-2 ring-inset ring-tiza/70 hover:bg-tiza hover:text-plano",
  light: "bg-tiza text-tinta hover:bg-tinta hover:text-tiza",
} as const;

type Props = {
  children: ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
} & ({ to: string; href?: never } | { href: string; to?: never });

export default function Button({ children, variant = "primary", className = "", to, href }: Props) {
  const classes = `inline-block rounded-[3px] px-5 py-3 font-[650] whitespace-nowrap transition-colors ${VARIANTS[variant]} ${className}`;
  if (to !== undefined) return <Link to={to} className={classes}>{children}</Link>;
  const external = href!.startsWith("http");
  return (
    <a href={href} className={classes} {...(external && { target: "_blank", rel: "noreferrer" })}>
      {children}
    </a>
  );
}
