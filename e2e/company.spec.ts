import { expect, test, type Page } from "@playwright/test";

const PATH = "/nosotros";
const MOMENTS = ["2013 Arrancamos", "2023 Taller propio", "17 piletas en 3 meses", "2026 RC estructuras"];
const VALUES = [
  "Compromiso",
  "Flexibilidad",
  "Mejora continua",
  "Responsabilidad",
  "Iniciativa",
  "Productividad",
  "Empatía",
  "Respeto",
  "Humildad",
];

const heading = (page: Page, name: string) => page.getByRole("heading", { name, exact: true });

test("nada se mueve: ni sola ni al bajar, y no se baja el 3D", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(PATH);
  await expect(heading(page, "Así venimos creciendo.")).toBeInViewport({ ratio: 1 });
  const places = () =>
    page.locator("main :is(h1, h2, header img, ol img)").evaluateAll((all) =>
      all.map((e) => {
        const { left, top } = e.getBoundingClientRect();
        return [Math.round(left), Math.round(top + scrollY), getComputedStyle(e).opacity];
      }),
    );
  await page.evaluate(() => document.fonts.ready);
  const before = await places();
  for (const part of [0.1, 0.25, 0.5]) {
    await page.evaluate((part) => scrollTo({ top: part * document.documentElement.scrollHeight, behavior: "instant" }), part);
    await page.waitForTimeout(150);
    expect(await places(), `al ${part * 100} %`).toEqual(before);
    expect(await page.locator("main").evaluate((e) => e.getAnimations({ subtree: true }).length)).toBe(0);
  }
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(requests.filter((url) => /Scene|stage-/.test(url))).toEqual([]);
});

test("la historia se lee en cuatro momentos, cada uno con su imagen", async ({ page }) => {
  await page.goto(PATH);
  const moments = page.getByRole("region", { name: "Cómo creció Rolcka" }).getByRole("listitem");
  await expect(moments.getByRole("heading")).toHaveText(MOMENTS);
  for (const moment of await moments.all()) {
    await moment.scrollIntoViewIfNeeded();
    const image = moment.getByRole("img");
    await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await image.getAttribute("alt")).toBeTruthy();
  }
});

test("sobre el fondo claro el menú va en azul, y en el resto del sitio en blanco", async ({ page }) => {
  // En pantallas anchas se ven los links; en celular, el botón del menú.
  const item = page.locator("body header").first().locator("nav a, > button").locator("visible=true").first();
  const color = () => item.evaluate((e) => getComputedStyle(e).color);
  await page.goto(PATH);
  await expect.poll(color).toBe("rgb(6, 24, 102)");
  await page.goto("/servicios");
  await expect.poll(color).toBe("rgb(255, 255, 255)");
});

test("misión, visión, los nueve valores y los clientes", async ({ page }) => {
  await page.goto(PATH);
  await expect(heading(page, "Misión")).toBeAttached();
  await expect(heading(page, "Visión")).toBeAttached();
  await expect(page.getByRole("region", { name: "Nuestros valores" }).getByRole("listitem")).toHaveText(VALUES);
  await expect(page.getByRole("region", { name: "Empresas que trabajan con nosotros" }).getByRole("listitem")).toHaveCount(15);
});

test("en cada ancho la portada entra en una pantalla y no pisa el menú", async ({ page }) => {
  for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const lang of ["es", "en"]) {
      await page.goto(`${PATH}?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const { top, bottom, right } = await page.getByRole("heading", { level: 1 }).evaluate((h1) => {
        const text = h1.nextElementSibling!.getBoundingClientRect();
        return { top: h1.getBoundingClientRect().top, bottom: text.bottom, right: text.right };
      });
      const where = `${width}x${height}, ${lang}`;
      expect(top, where).toBeGreaterThanOrEqual(72);
      expect(height - bottom, where).toBeGreaterThanOrEqual(16);
      expect(width - right, where).toBeGreaterThanOrEqual(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), where).toBeLessThanOrEqual(0);
    }
  }
});
