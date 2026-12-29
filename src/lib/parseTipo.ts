import type { TipoEquipo } from "./wizardWhatsapp";

const TIPOS: readonly string[] = ["piletas", "bombas", "cisternas"] satisfies TipoEquipo[];

/** El tipo que viene en la dirección (`?tipo=`), o vacío si no es uno de los que existen. */
export function parseTipo(raw: string | null): TipoEquipo | "" {
  return raw && TIPOS.includes(raw) ? (raw as TipoEquipo) : "";
}
