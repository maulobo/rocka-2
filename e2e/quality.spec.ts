import { createRequire } from "node:module";
import { expect, test, type Page } from "@playwright/test";
import type { AxeResults } from "axe-core";
import pages from "../src/data/pages.json" with { type: "json" };

const AXE = createRequire(import.meta.url).resolve("axe-core");

/** Faltas serias o críticas, con el elemento que las causa. */
async function violations(page: Page) {
  if (!(await page.evaluate(() => "axe" in window))) await page.addScriptTag({ path: AXE });
  // A mitad de una animación los colores no son los que quedan: la barra, por ejemplo, tarda en esconderse.
  await page.evaluate(() => Promise.allSettled(document.getAnimations().map((animation) => animation.finished)));
  const results = await page.evaluate(() =>
    (window as unknown as { axe: { run: (options: object) => Promise<AxeResults> } }).axe.run({
      resultTypes: ["violations"],
    }),
  );
  return results.violations
    .filter(({ impact }) => impact === "serious" || impact === "critical")
    .flatMap(({ id, nodes }) => nodes.map((node) => `${id}: ${node.html.slice(0, 140)}`));
}

for (const path of [...pages.map((page) => page.path), "/no-existe"]) {
  test(`${path} es accesible`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeAttached();
    expect(await violations(page)).toEqual([]);
  });
}

for (const [name, path, places] of [
  ["el inicio", "/", [0.28, 0.5, 0.7, 0.99, 1.4]],
  ["empresa", "/nosotros", [0.02, 0.28, 0.48, 0.72, 0.99]],
] as const) {
  test(`${name} es accesible en cada tramo de la historia`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
    for (const p of places) {
      await page.evaluate((p) => {
        const story = document.querySelector<HTMLElement>("[data-story]")!;
        scrollTo({ top: story.offsetTop + p * (story.offsetHeight - innerHeight), behavior: "instant" });
      }, p);
      await page.waitForTimeout(700);
      expect(await violations(page), `en ${p}`).toEqual([]);
    }
  });
}

test("las fotos del taller y el crecimiento son accesibles", async ({ page }) => {
  await page.goto("/");
  for (const [selector, p] of [["[data-workshop]", 0], ["[data-workshop]", 0.38], ["[data-workshop]", 1], ["[data-growth]", 0], ["[data-growth]", 1]] as const) {
    await page.evaluate(([selector, p]) => {
      const section = document.querySelector<HTMLElement>(selector)!;
      const top = section.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + p * (section.offsetHeight - innerHeight), behavior: "instant" });
    }, [selector, p] as const);
    await page.waitForTimeout(500);
    expect(await violations(page), `${selector} en ${p}`).toEqual([]);
  }
});

for (const path of ["/", "/nosotros"]) {
  test(`${path} es accesible con movimiento reducido`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await violations(page)).toEqual([]);
  });
}

test("los avisos de error y la confirmación son accesibles", async ({ page }) => {
  await page.addInitScript(() => Object.assign(window, { open: () => null }));
  const prepare = page.getByRole("button", { name: "Preparar mensaje de WhatsApp" });
  await page.goto("/contacto");
  await prepare.click();
  expect(await violations(page)).toEqual([]);
  await page.getByLabel("Nombre").fill("Ana");
  await page.getByLabel("Qué necesitás").fill("Una pileta");
  await prepare.click();
  await expect(page.getByRole("link", { name: "Abrir WhatsApp" })).toBeVisible();
  expect(await violations(page)).toEqual([]);
  await page.goto("/consulta?tipo=piletas");
  await page.getByRole("button", { name: "Siguiente" }).click();
  await expect(page.getByRole("alert")).toBeVisible();
  expect(await violations(page)).toEqual([]);
});
