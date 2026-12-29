import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, test, vi } from "vitest";
import { LanguageProvider } from "../src/context/LanguageContext";
import { useLanguage } from "../src/context/useLanguage";

function Probe() {
  const { lang, toggleLang } = useLanguage();
  return (
    <>
      <p>idioma: {lang}</p>
      <button onClick={toggleLang}>toggle</button>
    </>
  );
}
const mount = () =>
  render(
    <LanguageProvider>
      <Probe />
    </LanguageProvider>,
  );

test("recuerda el idioma y lo declara en <html>", async () => {
  const first = mount();
  expect(document.documentElement.lang).toBe("es");
  await userEvent.click(screen.getByRole("button", { name: "toggle" }));
  expect(document.documentElement.lang).toBe("en");
  first.unmount();
  mount();
  expect(screen.getByText("idioma: en")).toBeInTheDocument();
});

test("un valor guardado inválido cae en español", () => {
  localStorage.setItem("rolcka-lang", "xx");
  mount();
  expect(document.documentElement.lang).toBe("es");
});

test("funciona aunque el navegador bloquee el almacenamiento", async () => {
  vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
    throw new Error("bloqueado");
  });
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("bloqueado");
  });
  mount();
  await userEvent.click(screen.getByRole("button", { name: "toggle" }));
  expect(document.documentElement.lang).toBe("en");
});
