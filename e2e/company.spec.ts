import { expect, test, type Page } from "@playwright/test";

const PATH = "/nosotros";
const STEPS = [
  { at: 0.02, title: "Así venimos creciendo." },
  { at: 0.28, title: "2013 Arrancamos" },
  { at: 0.48, title: "2023 Taller propio" },
  { at: 0.74, title: "17 piletas en 3 meses" },
  { at: 0.99, title: "2026 RC estructuras" },
];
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
const animated = (page: Page) => page.locator("[data-story='3d']");

async function scrollToProgress(page: Page, p: number) {
  await page.evaluate((p) => {
    const section = document.querySelector<HTMLElement>("[data-story]")!;
    window.scrollTo({ top: section.offsetTop + p * (section.offsetHeight - window.innerHeight), behavior: "instant" });
  }, p);
}

test("la planta crece en cinco pasos, de a un texto por vez", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  await page.goto(PATH);
  await expect(animated(page)).toBeAttached({ timeout: 15_000 });
  for (const { at, title } of STEPS) {
    await scrollToProgress(page, at);
    await expect(heading(page, title)).toBeVisible();
    await expect(heading(page, title)).toBeInViewport({ ratio: 1 });
    for (const other of STEPS) {
      if (other.title !== title) await expect(heading(page, other.title)).toBeHidden();
    }
  }
  expect(problems).toEqual([]);
});

test("las piletas se cuentan hasta 17", async ({ page }) => {
  await page.goto(PATH);
  await expect(animated(page)).toBeAttached({ timeout: 15_000 });
  const count = page.locator("[data-count]");
  await scrollToProgress(page, 0.65);
  await expect.poll(async () => Number(await count.textContent())).toBeGreaterThan(1);
  expect(Number(await count.textContent())).toBeLessThan(17);
  await scrollToProgress(page, 0.75);
  await expect(count).toHaveText("17");
});

test("con movimiento reducido la cuenta en cinco imágenes, sin bajar el 3D", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(PATH);
  await expect(page.locator("[data-story='stills']")).toBeAttached();
  for (const { title } of STEPS) {
    await heading(page, title).scrollIntoViewIfNeeded();
    await expect(heading(page, title)).toBeInViewport();
  }
  const images = page.locator("[data-story] img");
  await expect(images).toHaveCount(5);
  await expect
    .poll(() => images.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
    .toBe(true);
  expect(requests.filter((url) => /Scene/.test(url))).toEqual([]);
});

test("si el 3D no se puede bajar, muestra las imágenes", async ({ page }) => {
  await page.route(/PlantScene.*\.js/, (route) => route.abort());
  await page.goto(PATH);
  await expect(page.locator("[data-story='stills']")).toBeAttached({ timeout: 15_000 });
  await expect(page.locator("canvas")).toHaveCount(0);
});

test("ir y volver entre inicio y empresa no acumula escenas", async ({ page }) => {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto(PATH);
  for (const path of ["/", PATH, "/"]) {
    await expect(page.locator("[data-story='3d'] canvas")).toHaveCount(1, { timeout: 15_000 });
    await page.evaluate((path) => document.querySelector<HTMLAnchorElement>(`footer a[href="${path}"]`)!.click(), path);
    await expect(page).toHaveURL(path);
  }
  await expect(page.locator("[data-story='3d'] canvas")).toHaveCount(1, { timeout: 15_000 });
  expect(problems).toEqual([]);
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

test("en cada ancho los textos de la historia entran y no pisan el menú", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of [[360, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900], [844, 390]]) {
    await page.setViewportSize({ width, height });
    for (const lang of ["es", "en"]) {
      await page.goto(`${PATH}?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const texts = await page.locator("[data-step]").evaluateAll((steps) =>
        steps.map((step) => {
          const frame = step.getBoundingClientRect();
          const text = step.querySelector("h1, h2")!.parentElement!.getBoundingClientRect();
          return { top: text.top - frame.top, bottom: frame.bottom - text.bottom, right: innerWidth - text.right };
        }),
      );
      for (const [i, { top, bottom, right }] of texts.entries()) {
        const where = `paso ${i}, ${width}x${height}, ${lang}`;
        expect(top, where).toBeGreaterThanOrEqual(72);
        expect(bottom, where).toBeGreaterThanOrEqual(16);
        expect(right, where).toBeGreaterThanOrEqual(0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  }
});
