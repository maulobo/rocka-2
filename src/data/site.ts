export const SITE = {
  url: "https://www.rolcka.com",
  phoneLabel: "+54 9 299 332-3446",
  whatsapp: "5492993323446",
  linksPhoneLabel: "+54 9 299 683-3790",
  linksWhatsapp: "5492996833790",
  email: "administracion@rolcka.com",
  shedsEmail: "estructuras@rolcka.com",
  hrEmail: "rrhh@rolcka.com",
  buyingEmail: "comprasrolcka@gmail.com",
  linkedin: "https://ar.linkedin.com/company/rolcka-srl",
} as const;

export function whatsappUrl(text?: string, phone: string = SITE.whatsapp): string {
  const base = `https://wa.me/${phone}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}
