import { expect, test, type Page } from "@playwright/test";
import { difference } from "./pixels";

const PATH = "/servicios/alquiler";
const cards = (page: Page) => page.getByRole("article");

/** Cuánto pasó de plano a equipo terminado, de 0 a 1. */
const built = (page: Page, card: number) =>
  cards(page).nth(card).locator("[data-build]").evaluate((e) => Number(getComputedStyle(e).getPropertyValue("--in")));

test("cada equipo se termina una sola vez, al llegar a él, y no vuelve a ser un plano", async ({ page }) => {
  await page.goto(PATH);
  expect(await built(page, 11)).toBe(0);
  await cards(page).nth(11).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 300);
  await expect.poll(() => built(page, 11)).toBe(1);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(900);
  expect(await built(page, 11)).toBe(1);
});

test("pasar el mouse no cambia el dibujo", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "solo con mouse");
  await page.goto(PATH);
  const drawing = cards(page).first().locator("[data-build]");
  await drawing.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => built(page, 0)).toBe(1);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(500);
  const before = await drawing.screenshot();
  // El link ocupa toda la tarjeta y queda por encima: se apunta al lugar, no al elemento.
  const box = (await drawing.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.waitForTimeout(900);
  expect(await difference(page, await drawing.screenshot(), before)).toBeLessThanOrEqual(2);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(900);
  expect(await difference(page, await drawing.screenshot(), before)).toBeLessThanOrEqual(2);
});

test("al filtrar y volver, lo que ya estaba terminado sigue terminado", async ({ page }) => {
  await page.goto(PATH);
  await cards(page).first().evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect.poll(() => built(page, 0)).toBe(1);
  await page.getByRole("button", { name: "Cisternas" }).click();
  await expect(cards(page)).toHaveCount(4);
  await page.getByRole("button", { name: "Todos" }).click();
  expect(await built(page, 0)).toBe(1);
});

test("con movimiento reducido los equipos ya están terminados", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PATH);
  await expect(page.locator("[data-build]")).toHaveCount(12);
  for (const drawing of await page.locator("[data-build]").all()) {
    expect(await drawing.evaluate((e) => getComputedStyle(e).clipPath)).toBe("none");
  }
});

test("las dos fotos reales cargan y están descriptas", async ({ page }) => {
  await page.goto(PATH);
  const photos = page.getByRole("main").locator('img[src^="/fotos/"]');
  await expect(photos).toHaveCount(2);
  for (const photo of await photos.all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await photo.getAttribute("alt")).toBeTruthy();
  }
});

test("el título no queda tapado por la foto", async ({ page }) => {
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["es", "en"]) {
      await page.goto(`${PATH}?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const crossed = await page.locator("main header").evaluate((header) => {
        const box = header.querySelector("[data-line]")!.getBoundingClientRect();
        return [...header.querySelectorAll("h1, p")].flatMap((e) => {
          const range = document.createRange();
          range.selectNodeContents(e);
          return [...range.getClientRects()]
            .filter((r) => r.top < box.bottom - 1)
            .filter((r) => r.right > (0.34 + 0.32 * ((r.top - box.top) / box.height)) * innerWidth)
            .map(() => e.textContent);
        });
      });
      expect(crossed, `${width} en ${lang}`).toEqual([]);
    }
  }
});
