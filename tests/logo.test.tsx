import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import { expect, test } from "vitest";
import { LOGO_ACCENT, LOGO_BASE, LOGO_BLUE, LOGO_RED } from "../src/data/logo";
import Logo from "../src/ui/Logo";

test("el logo va siempre con el azul y el rojo originales, sobre blanco", () => {
  expect([LOGO_BLUE, LOGO_RED]).toEqual(["#222a51", "#a92812"]);
  const { container } = render(<Logo />);
  const fills = [...container.querySelectorAll("path")].map((path) => path.getAttribute("fill"));
  expect(fills).toEqual([LOGO_BLUE, LOGO_RED]);
  expect(container.firstElementChild).toHaveClass("bg-tiza", "text-tinta");
});

test("el loader, que va escrito en el HTML, usa el mismo logo", () => {
  const html = readFileSync("index.html", "utf8");
  for (const piece of [LOGO_BASE, LOGO_ACCENT, LOGO_BLUE, LOGO_RED]) expect(html).toContain(piece);
});
