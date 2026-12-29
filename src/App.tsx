import { useEffect } from "react";
import { createBrowserRouter, Navigate, RouterProvider } from "react-router-dom";
import { LanguageProvider } from "./context/LanguageContext";
import redirects from "./data/redirects.json";
import { dismissLoader } from "./lib/loader";
import { startSmoothScroll } from "./lib/smoothScroll";
import AlquilerPage from "./pages/AlquilerPage";
import ArenadoPage from "./pages/ArenadoPage";
import ConsultaPage from "./pages/ConsultaPage";
import ContactPage from "./pages/ContactPage";
import FabricacionPage from "./pages/FabricacionPage";
import HomePage from "./pages/HomePage";
import LinksPage from "./pages/LinksPage";
import NosotrosPage from "./pages/NosotrosPage";
import NotFoundPage from "./pages/NotFoundPage";
import PipingPage from "./pages/PipingPage";
import ServicesPage from "./pages/ServicesPage";
import Layout from "./ui/Layout";

const router = createBrowserRouter([
  // Vercel ya redirige estas direcciones; acá cubren desarrollo y cualquier otro servidor.
  ...redirects.map(({ from, to, lang }) => ({
    path: from,
    element: <Navigate to={lang ? `${to}?lang=${lang}` : to} replace />,
  })),
  { element: <Layout bare />, children: [{ path: "/links", element: <LinksPage /> }] },
  {
    element: <Layout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/servicios", element: <ServicesPage /> },
      { path: "/servicios/alquiler", element: <AlquilerPage /> },
      { path: "/servicios/fabricacion", element: <FabricacionPage /> },
      { path: "/servicios/arenado", element: <ArenadoPage /> },
      { path: "/servicios/piping", element: <PipingPage /> },
      { path: "/nosotros", element: <NosotrosPage /> },
      { path: "/contacto", element: <ContactPage /> },
      { path: "/consulta", element: <ConsultaPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

export default function App() {
  useEffect(() => void dismissLoader().then(startSmoothScroll), []);
  return (
    <LanguageProvider>
      <RouterProvider router={router} />
    </LanguageProvider>
  );
}
