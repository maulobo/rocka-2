import { existsSync } from "node:fs";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { expect, test } from "vitest";
import { LanguageProvider } from "../src/context/LanguageContext";
import { EQUIPMENT } from "../src/data/equipment";
import AlquilerPage from "../src/pages/AlquilerPage";

function openCatalog(lang = "es") {
  localStorage.setItem("rolcka-lang", lang);
  render(
    <MemoryRouter>
      <LanguageProvider>
        <AlquilerPage />
      </LanguageProvider>
    </MemoryRouter>,
  );
}

test("12 equipos con las cantidades por categoría", () => {
  const count: Record<string, number> = {};
  for (const { category } of EQUIPMENT) count[category] = (count[category] ?? 0) + 1;
  expect(count).toEqual({ piletas: 3, bombas: 2, cisternas: 4, tanques: 2, tableros: 1 });
});

test("cada equipo dice para qué sirve, en los dos idiomas", () => {
  for (const { id, text } of EQUIPMENT) {
    expect(text.es.length, id).toBeGreaterThan(50);
    expect(text.en.length, id).toBeGreaterThan(50);
  }
  openCatalog();
  expect(screen.getByRole("article", { name: /agitación de lodo/ })).toHaveTextContent(/partículas sólidas en suspensión/);
});

test("todos tienen sus dos dibujos", () => {
  for (const { kind } of EQUIPMENT) {
    expect(existsSync(`public/equipment/${kind}-line.webp`)).toBe(true);
    expect(existsSync(`public/equipment/${kind}-solid.webp`)).toBe(true);
  }
});

test("de un mismo equipo, el más grande se dibuja más grande", () => {
  const sizes = (kind: string) => EQUIPMENT.filter((e) => e.kind === kind).map((e) => [e.capacity!.es, e.scale ?? 1]);
  expect(sizes("cisterna-gasoil")).toEqual([["20 m³", 1], ["10 m³", 0.84], ["5 m³", 0.7]]);
  for (const kind of ["pileta-acumulacion", "bomba", "tanque"]) {
    const scales = sizes(kind).map(([, scale]) => scale);
    expect(new Set(scales).size, kind).toBe(scales.length);
  }
});

test("filtrar por cisternas muestra 4 y lo anuncia", async () => {
  openCatalog();
  expect(screen.getAllByRole("article")).toHaveLength(12);
  const button = screen.getByRole("button", { name: "Cisternas" });
  await userEvent.click(button);
  expect(button).toHaveAttribute("aria-pressed", "true");
  expect(screen.getAllByRole("article")).toHaveLength(4);
  expect(screen.getByRole("status")).toHaveTextContent("4 equipos");
  await userEvent.click(screen.getByRole("button", { name: "Tableros eléctricos" }));
  expect(screen.getByRole("status")).toHaveTextContent("1 equipo");
});

test("pedir una bomba lleva al pedido con el tipo elegido", () => {
  openCatalog();
  const pump = screen.getByRole("article", { name: /Bomba centrífuga 8×6/ });
  expect(within(pump).getByRole("link")).toHaveAttribute("href", "/consulta?tipo=bombas");
});

test("tanques y tablero van a contacto, porque el pedido no los contempla", () => {
  openCatalog();
  for (const name of [/Tanque de agua.*3 × 9/, /Tablero/]) {
    expect(within(screen.getByRole("article", { name })).getByRole("link")).toHaveAttribute("href", "/contacto");
  }
});

test("en inglés no quedan datos en español", () => {
  openCatalog("en");
  expect(screen.getByRole("article", { name: /Mud agitation tank/ })).toHaveTextContent("Three 10 HP gearmotors");
  expect(document.body).not.toHaveTextContent(/Pileta|Bomba|Cisterna |Gasoil|Fluido|litros|Zonas/);
});
