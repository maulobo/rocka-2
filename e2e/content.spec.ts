import { expect, test } from "@playwright/test";
import pages from "../src/data/pages.json" with { type: "json" };
import { en } from "../src/i18n/en";
import { es } from "../src/i18n/es";

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const english = strings(en);
/** Textos que solo pueden aparecer si algo quedó sin traducir. */
const onlySpanish = strings(es).filter((text) => text.length > 3 && !english.some((other) => other.includes(text)));

test("las ISO figuran en proceso", async ({ page }) => {
  await page.goto("/nosotros");
  const certs = page.getByRole("region", { name: "Normas y certificaciones" }).getByRole("listitem");
  await expect(certs).toHaveCount(4);
  for (const text of await certs.allInnerTexts()) {
    expect(text).toMatch(text.includes("ISO") ? /En proceso/ : /Activo/);
  }
});

test("no quedan afirmaciones retiradas", async ({ page }) => {
  for (const { path } of pages) {
    await page.goto(path);
    expect(await page.locator("body").innerText()).not.toMatch(
      /YPF|Pluspetrol|Pampa Energía|Tecpetrol|Cliente verificado|18 empresas|Descargar PDF|Midland|Pekín|CIPPE|sin tercerizar|QHSE/i,
    );
  }
});

for (const { path } of pages.filter((p) => p.path !== "/consulta")) {
  test(`${path} en inglés no deja textos en español`, async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("rolcka-lang", "en"));
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    const text = await page.locator("body").evaluate((body) => body.textContent ?? "");
    expect(onlySpanish.filter((phrase) => text.includes(phrase))).toEqual([]);
    expect(text).not.toMatch(/ROLCKA opera|Piletas de|Soldadores/);
  });
}

test("cada servicio lleva a su página", async ({ page }) => {
  for (const [name, path] of [
    ["Ver fabricación", "/servicios/fabricacion"],
    ["Ver piping y estructuras", "/servicios/piping"],
    ["Ver arenado y pintura", "/servicios/arenado"],
    ["Ver equipos disponibles", "/servicios/alquiler"],
  ]) {
    await page.goto("/servicios");
    await page.getByRole("main").getByRole("link", { name }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  }
});

test("Fabricación explica las cinco piletas y lo demás que se fabrica", async ({ page }) => {
  await page.goto("/servicios/fabricacion");
  const tanks = page.getByRole("region", { name: "Piletas" });
  await expect(tanks.getByRole("heading", { level: 3 })).toHaveText([
    "Acumulación de agua y lodo",
    "Agitación de lodos",
    "Desfogue",
    "Con zaranda",
    "Ensayo",
  ]);
  const photo = tanks.getByRole("img");
  await photo.scrollIntoViewIfNeeded();
  await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  for (const name of ["Cisternas y tanques", "Estructuras y plataformas", "Piping", "Tráilers y módulos habitacionales"]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
});

for (const path of ["/servicios", "/servicios/fabricacion", "/servicios/piping", "/servicios/arenado", "/nosotros"]) {
  test(`${path} cierra con un solo llamado y entra en pantalla`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("main").getByRole("link", { name: "Hablemos de tu proyecto" })).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });
}
