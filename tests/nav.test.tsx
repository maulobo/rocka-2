import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import { LanguageProvider } from "../src/context/LanguageContext";
import Nav from "../src/ui/Nav";

test.each([
  ["/servicios", ["Servicios"]],
  ["/servicios/piping", ["Servicios"]],
  ["/servicios/alquiler", ["Equipos"]],
  ["/nosotros", ["Empresa"]],
  ["/contacto", []],
])("en %s se marca %j", (path, expected) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <LanguageProvider>
        <Nav />
      </LanguageProvider>
    </MemoryRouter>,
  );
  const links = within(screen.getByRole("navigation")).getAllByRole("link");
  expect(links.filter((link) => link.getAttribute("aria-current") === "page").map((link) => link.textContent)).toEqual(expected);
});
