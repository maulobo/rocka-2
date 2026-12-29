import { expect, test, type Page } from "@playwright/test";

const PATH = "/nosotros";
const MOMENTS = ["2013 Arranca Rolcka", "2023 Metalúrgica propia", "2025 17 piletas en 3 meses", "2026 RC estructuras"];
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

test("abre con el taller a pantalla completa, sin 3D", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto(PATH);
  await expect(heading(page, "Detrás de cada equipo hay una empresa.")).toBeInViewport({ ratio: 1 });
  const photo = page.locator("main header img");
  await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  const { width, height } = page.viewportSize()!;
  expect(await photo.boundingBox()).toMatchObject({ x: 0, y: 0, width, height });
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await page.waitForTimeout(400);
  await expect(page.locator("canvas")).toHaveCount(0);
  expect(requests.filter((url) => /Scene|stage-|planta/.test(url))).toEqual([]);
});

test("las fotos no se mueven al bajar: lo único que se anima son los textos", async ({ page }) => {
  await page.goto(PATH);
  await expect(page.locator("#loader")).toHaveCount(0);
  const places = () =>
    page.locator("main :is(header img, ol img, ol svg)").evaluateAll((all) =>
      all.map((e) => {
        const { left, top, width, height } = e.getBoundingClientRect();
        return [left, top + scrollY, width, height].map(Math.round);
      }),
    );
  const before = await places();
  for (const part of [0.15, 0.35]) {
    await page.evaluate((part) => scrollTo({ top: part * document.documentElement.scrollHeight, behavior: "instant" }), part);
    await page.waitForTimeout(150);
    expect(await places(), `al ${part * 100} %`).toEqual(before);
  }
});

test("la historia se lee en cuatro momentos, cada uno con su imagen", async ({ page }) => {
  await page.goto(PATH);
  const moments = page.getByRole("region", { name: "Cómo creció Rolcka" }).getByRole("listitem");
  await expect(moments.getByRole("heading")).toHaveText(MOMENTS);
  for (const moment of (await moments.all()).slice(0, 3)) {
    await moment.scrollIntoViewIfNeeded();
    const image = moment.getByRole("img");
    await expect.poll(() => image.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await image.getAttribute("alt")).toBeTruthy();
  }
  // De las naves todavía no hay fotos: va el dibujo.
  await expect(moments.last().locator("svg")).toBeVisible();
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
