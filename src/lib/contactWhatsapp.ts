import { whatsappUrl } from "../data/site";

export type ContactData = { name: string; email: string; company: string; service: string; message: string };

export function buildContactUrl({ name, email, company, service, message }: ContactData): string {
  const rows = [
    ["Nombre", name],
    ["Empresa", company],
    ["Email", email],
    ["Servicio", service],
  ].filter(([, value]) => value);
  const details = rows.map(([label, value]) => `${label}: ${value}`).join("\n");
  return whatsappUrl(`CONSULTA WEB ROLCKA SRL\n${details}\n\n${message}`);
}
