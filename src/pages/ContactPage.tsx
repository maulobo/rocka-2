import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/useLanguage";
import { SITE, whatsappUrl } from "../data/site";
import { es } from "../i18n/es";
import { buildContactUrl, type ContactData } from "../lib/contactWhatsapp";
import { Field, FormButton, Select, Sheet, TextArea, TextInput } from "../ui/form";
import MessageReady from "../ui/MessageReady";
import PageHeader from "../ui/PageHeader";

export default function ContactPage() {
  const { contact } = useLanguage().copy;
  return (
    <>
      <PageHeader title={contact.title} lead={contact.lead} />
      <div className="grid items-start gap-x-[clamp(2rem,6vw,7rem)] gap-y-14 px-margen pb-[clamp(4rem,11vh,8rem)] lg:grid-cols-[1.45fr_1fr]">
        <Sheet className="max-lg:order-first">
          <ContactForm />
        </Sheet>
        <div className="space-y-9">
          <dl className="space-y-6">
            <Detail label={contact.phone} href={whatsappUrl()}>{SITE.phoneLabel}</Detail>
            <Detail label={contact.mail} href={`mailto:${SITE.email}`}>{SITE.email}</Detail>
            <Detail label={contact.place}>{contact.placeText}</Detail>
          </dl>
          <div className="border-t border-tiza/30 pt-8">
            <h2 className="titulo text-[clamp(1.5rem,2.3vw,2.3rem)]">{contact.orderTitle}</h2>
            <p className="mt-3 mb-3 max-w-[36ch] text-bruma">{contact.orderText}</p>
            <Link
              to="/consulta"
              className="inline-block py-1.5 font-[650] underline decoration-2 underline-offset-[0.35em] hover:decoration-rojo"
            >
              {contact.orderButton}
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

function Detail({ label, href, children }: { label: string; href?: string; children: string }) {
  return (
    <div>
      <dt className="text-bruma">{label}</dt>
      <dd className="mt-0.5 text-[clamp(1.1rem,1.6vw,1.5rem)] font-[650] tracking-[-0.01em] wrap-anywhere">
        {href ? (
          <a
            href={href}
            className="underline-offset-4 hover:underline"
            {...(href.startsWith("http") && { target: "_blank", rel: "noreferrer" })}
          >
            {children}
          </a>
        ) : (
          children
        )}
      </dd>
    </div>
  );
}

// La consulta la lee Rolcka: el servicio viaja siempre en español.
const SERVICES = es.contact.serviceOptions;
const EMPTY: ContactData = { name: "", email: "", company: "", service: SERVICES[0], message: "" };
const EMAIL = /^\S+@\S+\.\S+$/;

function ContactForm() {
  const { contact } = useLanguage().copy;
  const [data, setData] = useState(EMPTY);
  const [checked, setChecked] = useState(false);
  const [url, setUrl] = useState<string | null>(null);
  const name = useRef<HTMLInputElement>(null);
  const email = useRef<HTMLInputElement>(null);
  const message = useRef<HTMLTextAreaElement>(null);

  const set = (key: keyof ContactData) => (value: string) => setData((prev) => ({ ...prev, [key]: value }));
  const errors = {
    name: !data.name.trim(),
    email: !!data.email.trim() && !EMAIL.test(data.email.trim()),
    message: !data.message.trim(),
  };
  const errorFor = (key: keyof typeof errors) => (checked && errors[key] ? contact.errors[key] : undefined);

  function submit(event: FormEvent) {
    event.preventDefault();
    setChecked(true);
    const first = [errors.name && name, errors.email && email, errors.message && message].find(Boolean);
    if (first) {
      first.current!.focus();
      return;
    }
    const link = buildContactUrl({
      ...data,
      name: data.name.trim(),
      email: data.email.trim(),
      company: data.company.trim(),
      message: data.message.trim(),
    });
    window.open(link, "_blank", "noopener");
    setUrl(link);
  }

  if (url) {
    return (
      <MessageReady url={url}>
        <FormButton variant="quiet" onClick={() => setUrl(null)}>{contact.edit}</FormButton>
      </MessageReady>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="space-y-6">
      <h2 className="titulo mb-8 text-[clamp(1.7rem,3vw,3rem)]">{contact.formTitle}</h2>
      <Field label={contact.name} error={errorFor("name")}>
        <TextInput ref={name} value={data.name} onChange={set("name")} autoComplete="name" />
      </Field>
      <div className="grid gap-6 sm:grid-cols-2">
        <Field label={contact.email} hint={contact.optional} error={errorFor("email")}>
          <TextInput ref={email} type="email" value={data.email} onChange={set("email")} autoComplete="email" />
        </Field>
        <Field label={contact.company} hint={contact.optional}>
          <TextInput value={data.company} onChange={set("company")} autoComplete="organization" />
        </Field>
      </div>
      <Field label={contact.service}>
        <Select
          value={data.service}
          onChange={set("service")}
          options={SERVICES.map((value, i) => ({ value, label: contact.serviceOptions[i] }))}
        />
      </Field>
      <Field label={contact.message} error={errorFor("message")}>
        <TextArea ref={message} rows={5} value={data.message} onChange={set("message")} />
      </Field>
      <FormButton type="submit">{contact.submit}</FormButton>
    </form>
  );
}
