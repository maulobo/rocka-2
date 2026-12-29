import { expect, test, type Page } from "@playwright/test";

const STEPS = ["Armamos.", "Soldamos.", "Pintamos.", "Terminamos.", "Entregamos."];

async function scrollWorkshop(page: Page, p: number) {
  await page.evaluate((p) => {
    const track = document.querySelector<HTMLElement>("[data-workshop]")!;
    const top = track.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + p * (track.offsetHeight - innerHeight), behavior: "instant" });
  }, p);
}

/** Qué paso se ve en el centro de la pantalla, contando los recortes. */
const onTop = (page: Page) =>
  page.evaluate(() => document.elementFromPoint(innerWidth / 2, innerHeight / 2)?.closest("li")?.querySelector("h3")?.textContent);

test("las fotos del taller entran de a una, en orden, y vuelven", async ({ page }) => {
  await page.goto("/");
  for (const [p, title] of [[0, 0], [0.27, 1], [0.5, 2], [0.72, 3], [1, 4], [0.5, 2], [0, 0]]) {
    await scrollWorkshop(page, p);
    await expect.poll(() => onTop(page), `en ${p}`).toBe(STEPS[title]);
  }
});

test("todas las fotos cargan y tienen descripción", async ({ page }) => {
  await page.goto("/");
  await scrollWorkshop(page, 0);
  const images = page.locator("[data-workshop] img");
  await expect(images).toHaveCount(5);
  await expect.poll(() => images.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  for (const alt of await images.evaluateAll((all) => all.map((i) => i.getAttribute("alt")))) expect(alt).toBeTruthy();
});

test("con movimiento reducido las fotos van una abajo de la otra", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  let last = -Infinity;
  for (const name of STEPS) {
    const title = page.getByRole("heading", { name, exact: true });
    await title.scrollIntoViewIfNeeded();
    await expect.poll(() => onTop(page)).toBeTruthy();
    const y = await title.evaluate((e) => e.getBoundingClientRect().top + scrollY);
    expect(y).toBeGreaterThan(last + 200);
    last = y;
  }
});

test("el crecimiento va de 2013 a RC estructuras, con su mail", async ({ page }) => {
  await page.goto("/");
  const growth = page.getByRole("region", { name: "Seguimos creciendo." });
  await expect(growth.getByRole("listitem")).toHaveCount(3);
  const years = await growth.locator("time").allInnerTexts();
  expect(years).toEqual(["2013", "2023", "2026"]);
  await expect(growth.getByRole("heading", { name: "RC estructuras" })).toBeAttached();
  await expect(growth.getByRole("link", { name: "Consultar por una nave" })).toHaveAttribute("href", "mailto:estructuras@rolcka.com");
});
