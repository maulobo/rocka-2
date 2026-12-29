import ConsultaWizard from "../components/ConsultaWizard";
import { useLanguage } from "../context/useLanguage";
import PageHeader from "../ui/PageHeader";

export default function ConsultaPage() {
  const { order } = useLanguage().copy;
  return (
    <>
      <PageHeader title={order.title} lead={order.lead} />
      <div lang="es" className="px-margen pb-[clamp(4rem,11vh,8rem)]">
        <ConsultaWizard />
      </div>
    </>
  );
}
