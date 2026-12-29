import { expect, test, type Page } from "@playwright/test";
import { difference } from "./pixels";

const photos = (page: Page) => page.getByRole("main").locator("li img");

/** Cuánto se dibujó de la línea roja en cada servicio, de 0 a 1. */
const line = (page: Page) =>
  page.locator("[data-line]").evaluateAll((all) => all.map((e) => Number(getComputedStyle(e).getPropertyValue("--t"))));

test("cada servicio se muestra con una foto real, descripta", async ({ page }) => {
  await page.goto("/servicios");
  await expect(photos(page)).toHaveCount(4);
  for (const photo of await photos(page).all()) {
    await photo.scrollIntoViewIfNeeded();
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
    expect(await photo.evaluate((i: HTMLImageElement) => i.currentSrc)).toContain("/fotos/");
    expect(await photo.getAttribute("alt")).toBeTruthy();
  }
});

test("pasar el mouse no cambia la foto", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "solo con mouse");
  await page.goto("/servicios");
  await expect(page.locator("#loader")).toHaveCount(0);
  const photo = photos(page).first();
  await photo.scrollIntoViewIfNeeded();
  await page.mouse.move(2, 2);
  await page.waitForTimeout(800);
  const box = (await photo.boundingBox())!;
  // Solo la parte que es foto: del otro lado de la diagonal está el link, que sí reacciona.
  const clip = { x: box.x, y: box.y, width: box.width * 0.45, height: box.height };
  const before = await page.screenshot({ clip });
  await page.mouse.move(clip.x + clip.width / 2, clip.y + clip.height / 2);
  await page.waitForTimeout(800);
  expect(await difference(page, await page.screenshot({ clip }), before)).toBeLessThanOrEqual(2);
});

test("la línea roja baja con el scroll y llega hasta el final", async ({ page }) => {
  await page.goto("/servicios");
  await page.waitForTimeout(300);
  expect((await line(page)).at(-1)).toBe(0);
  await page.evaluate(() => scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect.poll(() => line(page)).toEqual([1, 1, 1, 1]);
});

test("con movimiento reducido la línea ya está dibujada", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/servicios");
  expect(await line(page)).toEqual([1, 1, 1, 1]);
});

test("ningún texto queda tapado por la foto", async ({ page }) => {
  for (const width of [390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const lang of ["es", "en"]) {
      await page.goto(`/servicios?lang=${lang}`);
      const crossed = await page.locator("main li").evaluateAll((all) =>
        all.flatMap((li) => {
          const box = li.querySelector("[data-line]")!.getBoundingClientRect();
          const right = li.dataset.side === "right";
          return [...li.querySelectorAll("h2, p, a")].flatMap((e) => {
            const range = document.createRange();
            range.selectNodeContents(e);
            return [...range.getClientRects()]
              .filter((r) => r.width > 0 && r.top < box.bottom - 1)
              .filter((r) => {
                // La diagonal va del 34 % al 66 % del ancho; con la foto a la izquierda, al revés.
                const at = (y: number) => 0.34 + 0.32 * ((y - box.top) / box.height);
                return right ? r.right > at(r.top) * innerWidth : r.left < (1 - at(r.top)) * innerWidth;
              })
              .map(() => e.textContent);
          });
        }),
      );
      expect(crossed, `${width} en ${lang}`).toEqual([]);
    }
  }
});
