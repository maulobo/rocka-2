import { Link, type LinkProps } from "react-router-dom";
import { prefersReducedMotion } from "../lib/motion";

/** Link a otra página del sitio, con la transición de src/index.css. Donde el navegador no la tiene, cambia directo. */
export default function SiteLink(props: LinkProps) {
  return <Link viewTransition={!prefersReducedMotion()} {...props} />;
}
