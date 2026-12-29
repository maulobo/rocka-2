import { useLanguage } from "../context/useLanguage";
import Button from "../ui/Button";
import PageHeader from "../ui/PageHeader";

export default function NotFoundPage() {
  const { notFound } = useLanguage().copy;
  return (
    <div className="flex min-h-svh flex-col [&>header]:flex-1">
      <PageHeader title={notFound.title} lead={notFound.lead}>
        <div className="flex flex-wrap gap-3">
          <Button to="/">{notFound.home}</Button>
          <Button to="/servicios/alquiler" variant="ghost">{notFound.equipment}</Button>
        </div>
      </PageHeader>
    </div>
  );
}
