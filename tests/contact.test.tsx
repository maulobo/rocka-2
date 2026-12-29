import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { LanguageProvider } from "../src/context/LanguageContext";
import { buildContactUrl } from "../src/lib/contactWhatsapp";
import ContactPage from "../src/pages/ContactPage";

const open = vi.fn();
beforeEach(() => {
  open.mockReset();
  vi.stubGlobal("open", open);
  render(
    <MemoryRouter>
      <LanguageProvider>
        <ContactPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
});
afterEach(() => vi.unstubAllGlobals());

const submit = () => userEvent.click(screen.getByRole("button", { name: "Preparar mensaje de WhatsApp" }));

test("el mensaje llega entero, con símbolos, tildes y saltos de línea", () => {
  const message = "Necesito 2 piletas & bombas #3\nEntrega: Añelo 50%";
  const url = new URL(buildContactUrl({ name: "Ana", email: "", company: "", service: "Alquiler", message }));
  expect(url.pathname).toBe("/5492993323446");
  expect(url.searchParams.get("text")).toBe(`CONSULTA WEB ROLCKA SRL\nNombre: Ana\nServicio: Alquiler\n\n${message}`);
});

test("sin nombre ni mensaje no abre WhatsApp y explica qué falta", async () => {
  await submit();
  expect(open).not.toHaveBeenCalled();
  const name = screen.getByLabelText("Nombre");
  expect(name).toHaveFocus();
  expect(name).toBeInvalid();
  expect(name).toHaveAccessibleDescription("Falta tu nombre.");
  expect(screen.getByLabelText("Qué necesitás")).toHaveAccessibleDescription("Contanos qué necesitás.");
});

test("un nombre en blanco no cuenta como nombre", async () => {
  await userEvent.type(screen.getByLabelText("Nombre"), "   ");
  await userEvent.type(screen.getByLabelText("Qué necesitás"), "Una pileta");
  await submit();
  expect(open).not.toHaveBeenCalled();
});

test("un email mal escrito se marca; vacío se acepta", async () => {
  await userEvent.type(screen.getByLabelText("Nombre"), "Ana");
  await userEvent.type(screen.getByLabelText("Qué necesitás"), "Una pileta");
  const email = screen.getByLabelText(/^Email/);
  await userEvent.type(email, "ana@empresa");
  await submit();
  expect(open).not.toHaveBeenCalled();
  expect(email).toHaveFocus();
  expect(email).toHaveAccessibleDescription("Revisá el email: parece incompleto.");
  await userEvent.clear(email);
  await submit();
  expect(open).toHaveBeenCalledOnce();
});

test("si el navegador bloquea la ventana queda el link, y se puede corregir sin perder lo escrito", async () => {
  open.mockReturnValue(null);
  await userEvent.type(screen.getByLabelText("Nombre"), "Ana");
  await userEvent.type(screen.getByLabelText("Qué necesitás"), "Una pileta");
  await submit();
  expect(screen.getByText(/Falta enviarlo desde WhatsApp/)).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Abrir WhatsApp" })).toHaveAttribute("href", open.mock.calls[0][0]);
  await userEvent.click(screen.getByRole("button", { name: "Corregir el mensaje" }));
  expect(screen.getByLabelText("Nombre")).toHaveValue("Ana");
});
