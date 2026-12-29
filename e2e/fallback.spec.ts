import { expect, test, type Page } from "@playwright/test";

const TITLES = [
  "Si tenés un plano, lo fabricamos.",
  "Fabricación propia",
  "Arenado y pintura",
  "Alquiler y venta",
  "17 piletas en 3 meses",
];

async function expectStills(page: Page) {
  await expect(page.locator("[data-story='stills']")).toBeAttached({ timeout: 15_000 });
  await expect(page.locator("canvas")).toHaveCount(0);
  for (const name of TITLES) {
    const title = page.getByRole("heading", { name, exact: true });
    await title.scrollIntoViewIfNeeded();
    await expect(title).toBeInViewport();
  }
  const images = page.locator("[data-story] img");
  await expect(images).toHaveCount(5);
  await expect
    .poll(() => images.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0)))
    .toBe(true);
}

test("sin WebGL muestra las imágenes", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : (original as (...a: unknown[]) => unknown).call(this, type, ...rest);
    } as typeof original;
  });
  await page.goto("/");
  await expectStills(page);
});

test("con movimiento reducido no hay canvas ni se baja el 3D", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expectStills(page);
  expect(requests.filter((url) => url.includes("TankScene"))).toEqual([]);
});

test("si el 3D no se puede bajar, muestra las imágenes", async ({ page }) => {
  await page.route(/TankScene.*\.js/, (route) => route.abort());
  await page.goto("/");
  await expectStills(page);
});

async function loseContext(page: Page) {
  await page.evaluate(() =>
    document.querySelector("canvas")!.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
  );
  await expect(page.locator("[data-story='stills']")).toBeAttached();
}

test("si se pierde el contexto a mitad de camino, sigue en el mismo paso", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  await page.evaluate(() => {
    const section = document.querySelector<HTMLElement>("[data-story]")!;
    window.scrollTo(0, 0.5 * (section.offsetHeight - window.innerHeight));
  });
  await expect(page.getByRole("heading", { name: "Arenado y pintura" })).toBeVisible();
  await loseContext(page);
  await expect(page.getByRole("heading", { name: "Arenado y pintura" })).toBeInViewport();
});

test("si se pierde con la historia ya pasada, no se mueve de lugar", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator("footer")).toBeInViewport();
  await page.waitForTimeout(300);
  await loseContext(page);
  await expect(page.locator("footer")).toBeInViewport();
});
