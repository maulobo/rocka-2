import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LanguageProvider } from "../src/context/LanguageContext";
import { parseTipo } from "../src/lib/parseTipo";
import { buildWhatsAppUrl, initialWizardData, type WizardData } from "../src/lib/wizardWhatsapp";
import ConsultaPage from "../src/pages/ConsultaPage";

const open = vi.fn();
beforeEach(() => {
  open.mockReset();
  vi.stubGlobal("open", open);
});
afterEach(() => vi.unstubAllGlobals());

function start(url = "/consulta") {
  render(
    <MemoryRouter initialEntries={[url]}>
      <LanguageProvider>
        <ConsultaPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

const pick = (group: string, option: string) =>
  userEvent.click(
    within(screen.getByRole("group", { name: new RegExp(`^${group}`) })).getByRole("button", { name: option }),
  );
const type = (label: RegExp, text: string) => userEvent.type(screen.getByLabelText(label), text);
const next = () => userEvent.click(screen.getByRole("button", { name: "Siguiente" }));
const send = () => userEvent.click(screen.getByRole("button", { name: "Preparar mensaje de WhatsApp" }));

async function fillContact() {
  await type(/Nombre de la empresa/, "Prueba & Cía");
  await type(/Nombre del contacto/, "Ana Pérez");
  await next();
}
const CONTACT = { empresa: "Prueba & Cía", contacto: "Ana Pérez" };

function expectMessage(data: Partial<WizardData>) {
  const url = buildWhatsAppUrl({ ...initialWizardData, ...CONTACT, ...data });
  expect(open).toHaveBeenCalledOnce();
  expect(open.mock.calls[0][0]).toBe(url);
  expect(screen.getByRole("link", { name: "Abrir WhatsApp" })).toHaveAttribute("href", url);
  expect(screen.getByText(/Falta enviarlo desde WhatsApp/)).toBeInTheDocument();
}

test.each([
  ["xyz", ""],
  ["", ""],
  [null, ""],
  ["toString", ""],
  ["bombas", "bombas"],
])("parseTipo(%s)", (raw, out) => expect(parseTipo(raw)).toBe(out));

test("un tipo inventado en la dirección arranca sin nada elegido", () => {
  start("/consulta?tipo=cualquiercosa");
  for (const name of ["Piletas", "Bombas centrífugas", "Cisternas"]) {
    expect(screen.getByRole("button", { name })).toHaveAttribute("aria-pressed", "false");
  }
});

test("el recorrido de piletas termina en WhatsApp", async () => {
  start();
  await pick("Tipo de equipo", "Piletas");
  await pick("Tipo de pileta", "Acumulación");
  await type(/Cantidad de equipos/, "2");
  await next();
  await fillContact();
  await pick("Capacidad", "70");
  await pick("Espesor de chapas", '1/4"');
  await pick("Entradas", '4"');
  await type(/Cantidad de entradas/, "2");
  await pick("Salidas", '6"');
  await next();
  await pick("Tipo de entrada", "Cuello de cisne");
  await pick("Escalera", "45°");
  await pick("Techo", "Cerrado");
  await pick("Tipo de válvula", "Esférica");
  await pick("Accesorios", "Arrestallama");
  await next();
  await pick("Tipo de fluido", "Agua");
  await pick("Interconexión", "Sí");
  await pick("Requiere transporte", "Sí");
  await type(/Observaciones/, "Entrega en Añelo #3");
  await send();
  expectMessage({
    tipo: "piletas",
    tipoPileta: "Acumulacion",
    cantidadPiletas: "2",
    capacidad: "70",
    espesorChapas: '1/4"',
    entradasPulgadas: '4"',
    cantidadEntradas: "2",
    salidasPulgadas: '6"',
    tipoEntrada: "Cuello de cisne",
    escalera: "45°",
    techo: "Cerrado",
    tipoValvula: "Esferica",
    arrestallama: true,
    tipoFluido: "Agua",
    interconexion: "Si",
    requiereTransporte: "Si",
    observaciones: "Entrega en Añelo #3",
  });
}, 15_000);

test("el recorrido de bombas termina en WhatsApp, viniendo del catálogo", async () => {
  start("/consulta?tipo=bombas");
  await pick("Servicio", "Compra");
  await type(/Cantidad de equipos/, "1");
  await next();
  await fillContact();
  await pick("Tipo de fluido", "Lodo");
  await type(/Potencia/, "100");
  await type(/Entrada/, "8");
  await type(/Salida/, "6");
  await pick("Bandeja ecológica", "Incluir bandeja ecológica");
  await pick("Requiere transporte", "No");
  await send();
  expectMessage({
    tipo: "bombas",
    servicio: "compra",
    cantidadBombas: "1",
    fluidoBomba: "Lodo",
    potenciaHP: "100",
    entradaBomba: "8",
    salidaBomba: "6",
    bandejaEcologicaBomba: true,
    requiereTransporte: "No",
  });
}, 15_000);

test("el recorrido de cisternas termina en WhatsApp", async () => {
  start("/consulta?tipo=cisternas");
  await next();
  await fillContact();
  await pick("Tipo de fluido", "Gasoil");
  await type(/Capacidad/, "20");
  await pick("Salidas", "Surtidor");
  await pick("Motores", "1 HP");
  await pick("Requiere transporte", "Sí");
  await send();
  expectMessage({
    tipo: "cisternas",
    tipoFluidoCisterna: "Gasoil",
    capacidadCisterna: "20",
    salidasCisterna: "Surtidor",
    motoresCisterna: "1 HP",
    requiereTransporte: "Si",
  });
}, 15_000);

test("si falta algo lo dice y no avanza", async () => {
  start("/consulta?tipo=piletas");
  await next();
  expect(screen.getByRole("alert")).toHaveTextContent("Elegí el tipo de pileta");
  expect(screen.getByRole("heading", { level: 2, name: "¿Qué necesitás?" })).toBeInTheDocument();
});

test("volver a un paso anterior conserva lo elegido", async () => {
  start("/consulta?tipo=bombas");
  await type(/Cantidad de equipos/, "3");
  await next();
  await userEvent.click(screen.getByRole("button", { name: "Anterior" }));
  expect(screen.getByLabelText(/Cantidad de equipos/)).toHaveValue("3");
});
