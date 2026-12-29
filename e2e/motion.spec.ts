import { expect, test, type Locator, type Page } from "@playwright/test";
import pages from "../src/data/pages.json" with { type: "json" };

const loader = (page: Page) => page.locator("#loader");

/** Los seudoelementos que se están animando: así se ve si hay una transición de página en curso. */
const running = (page: Page) =>
  page.evaluate(() => document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement ?? ""));

/** Clic desde el código: el link puede estar lejos, y acá importa lo que pasa después. */
const follow = (page: Page, to: string) =>
  page.evaluate((to) => document.querySelector<HTMLAnchorElement>(`footer a[href="${to}"]`)!.click(), to);

test("el loader muestra el logo mientras carga y se va solo", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  await page.route(/\/assets\/index-.*\.js/, async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/servicios", { waitUntil: "commit" });
  await expect(loader(page)).toBeVisible();
  await expect(loader(page).locator("path")).toHaveCount(2);
  await page.waitForTimeout(600);
  await expect(loader(page)).toBeVisible();
  release();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(loader(page)).toHaveCount(0, { timeout: 3000 });
});

test("el loader no tapa los clics ni lo anuncia el lector de pantalla", async ({ page }) => {
  await page.goto("/servicios", { waitUntil: "commit" });
  await expect(loader(page)).toHaveAttribute("aria-hidden", "true");
  await expect(loader(page)).toHaveCSS("pointer-events", "none");
});

test("cambiar de página pasa con el corte del logo, y termina arriba", async ({ page }) => {
  await page.goto("/servicios");
  await expect(loader(page)).toHaveCount(0);
  await page.evaluate(() => scrollTo({ top: 900, behavior: "instant" }));
  await follow(page, "/nosotros");
  await expect.poll(() => running(page), { intervals: [20] }).toContain("::view-transition-new(root)");
  await expect(page).toHaveURL(/\/nosotros$/);
  await expect.poll(() => running(page).then((all) => all.filter((p) => p.startsWith("::view-transition")))).toEqual([]);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("al ir al inicio, el 3D espera a que termine la transición", async ({ page }) => {
  await page.goto("/servicios");
  await expect(loader(page)).toHaveCount(0);
  await page.evaluate(() => {
    const seen = ((window as unknown as { seen: object[] }).seen = []) as object[];
    new PerformanceObserver((list) => {
      for (const { name } of list.getEntries()) {
        if (!name.includes("TankScene")) continue;
        const busy = document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition"));
        seen.push({ busy });
      }
    }).observe({ type: "resource" });
    document.querySelector<HTMLAnchorElement>('header a[href="/"]')!.click();
  });
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  expect(await page.evaluate(() => (window as unknown as { seen: object[] }).seen)).toEqual([{ busy: false }]);
});

test("con movimiento reducido no hay loader animado, ni transición, ni scroll suave", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/servicios");
  await expect(loader(page)).toHaveCount(0, { timeout: 500 });
  await follow(page, "/nosotros");
  await expect(page).toHaveURL(/\/nosotros$/);
  await page.waitForTimeout(500);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
});

test("la rueda del mouse baja suave en la compu; en el celular el scroll es el de siempre", async ({ page }, info) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url()));
  await page.goto("/servicios/alquiler");
  await expect(loader(page)).toHaveCount(0);
  if (info.project.name === "mobile") {
    await page.waitForTimeout(800);
    await expect(page.locator("html")).not.toHaveClass(/lenis/);
    expect(requests.filter((url) => /lenis/i.test(url))).toEqual([]);
    return;
  }
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 700);
  const path = await page.evaluate(async () => {
    const seen: number[] = [];
    for (let i = 0; i < 90; i++) seen.push(await new Promise<number>((r) => requestAnimationFrame(() => r(Math.round(scrollY)))));
    return seen;
  });
  expect(new Set(path).size, "pasos intermedios").toBeGreaterThan(10);
  expect(path).toEqual([...path].sort((a, b) => a - b));
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(700);
});

test("el envión del scroll no pasa a la página siguiente", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "solo con mouse");
  await page.goto("/servicios/alquiler");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  await page.mouse.move(700, 400);
  await page.mouse.wheel(0, 3000);
  await page.waitForTimeout(60);
  await follow(page, "/nosotros");
  await expect(page).toHaveURL(/\/nosotros$/);
  await page.waitForTimeout(900);
  expect(await page.evaluate(() => scrollY)).toBe(0);
});

test("la rueda sobre un campo largo mueve el campo, no la página", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "solo con mouse");
  await page.goto("/contacto");
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const field = page.getByLabel("Qué necesitás");
  await field.fill(Array(60).fill("Una línea").join("\n"));
  await field.evaluate((e) => (e.scrollTop = 0));
  await field.hover();
  const before = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 200);
  await expect.poll(() => field.evaluate((e) => e.scrollTop)).toBeGreaterThan(100);
  expect(await page.evaluate(() => scrollY)).toBe(before);
});

const missing = (page: Page) =>
  page.locator("main img").evaluateAll((all) =>
    (all as HTMLImageElement[]).filter((i) => !i.complete || !i.naturalWidth).map((i) => i.src.split("/").pop()),
  );

for (const path of ["/", "/servicios/alquiler", "/nosotros"]) {
  test(`${path} baja todas sus fotos apenas abre, sin esperar a que llegues a ellas`, async ({ page }) => {
    await page.goto(path);
    await expect.poll(() => missing(page), { timeout: 6000 }).toEqual([]);
    expect(await page.evaluate(() => scrollY)).toBe(0);
  });
}

test("al cambiar de página también se adelantan las fotos de la nueva", async ({ page }) => {
  await page.goto("/contacto");
  await expect(loader(page)).toHaveCount(0);
  await follow(page, "/servicios/alquiler");
  await expect(page).toHaveURL(/alquiler$/);
  await expect.poll(() => missing(page), { timeout: 6000 }).toEqual([]);
});

test("con el ahorro de datos prendido, solo se bajan las fotos que se van viendo", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "connection", { value: { saveData: true } }));
  await page.goto("/servicios/alquiler");
  await page.waitForTimeout(3000);
  expect((await missing(page)).length).toBeGreaterThan(5);
});

/** Cuánto le falta subir a cada palabra de un título. En cero, ya está en su lugar. */
const lift = (title: Locator) =>
  title.locator("[data-palabra] > span").evaluateAll((words) => words.map((e) => Math.round(new DOMMatrix(getComputedStyle(e).transform).f)));
const settled = (title: Locator) => expect.poll(async () => new Set(await lift(title))).toEqual(new Set([0]));

test("los títulos suben de a un renglón al llegar, y ahí se quedan", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/nosotros");
  await settled(page.getByRole("heading", { level: 1 }));
  const title = page.getByRole("heading", { name: "Normas y certificaciones" });
  expect(Math.min(...(await lift(title)))).toBeGreaterThan(0);
  await title.scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollBy({ top: 300, behavior: "instant" }));
  await settled(title);
  const lines = await title.locator("[data-palabra]").evaluateAll((words) =>
    words.map((e) => [Math.round(e.getBoundingClientRect().top), getComputedStyle(e.firstElementChild!).transitionDelay]),
  );
  // Las palabras del mismo renglón salen juntas; el de abajo, un poco después.
  const delays = new Map(lines as [number, string][]);
  expect(delays.size).toBe(2);
  expect(new Set(delays.values()).size).toBe(2);
  for (const [top, delay] of lines) expect(delays.get(top as number)).toBe(delay);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(200);
  expect(new Set(await lift(title))).toEqual(new Set([0]));
});

for (const { path } of pages) {
  test(`bajando por ${path} no queda ningún texto escondido`, async ({ page }) => {
    await page.goto(path);
    await expect(loader(page)).toHaveCount(0);
    await page.evaluate(async () => {
      const frame = () => new Promise((r) => requestAnimationFrame(r));
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.6) {
        scrollTo({ top: y, behavior: "instant" });
        // Por cuadros y no por tiempo: con la máquina cargada, el navegador no llega a ver cada parada.
        for (let i = 0; i < 4; i++) await frame();
      }
    });
    // Los que guía el scroll (la historia y el taller) se prenden y se apagan con su paso.
    const hidden = () =>
      page.evaluate(() => [...document.querySelectorAll("[data-palabra] > span, .acompana")]
        .filter((e) => !e.closest("[data-guiado]"))
        .filter((e) => getComputedStyle(e).opacity !== "1" || !["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(getComputedStyle(e).transform))
        .map((e) => e.textContent));
    await expect.poll(hidden).toEqual([]);
  });
}

test("en la historia y en el taller, el título sube cuando le toca a su paso", async ({ page }) => {
  await page.goto("/");
  await expect(loader(page)).toHaveCount(0);
  const go = (selector: string, p: number) =>
    page.evaluate(([selector, p]) => {
      const e = document.querySelector<HTMLElement>(selector)!;
      scrollTo({ top: e.getBoundingClientRect().top + scrollY + p * (e.offsetHeight - innerHeight), behavior: "instant" });
    }, [selector, p] as const);
  const step = page.locator("[data-story] h2", { hasText: "Fabricación propia" });
  expect(Math.min(...(await lift(step)))).toBeGreaterThan(0);
  await go("[data-story]", 0.28);
  await settled(step);
  const photo = page.locator("[data-workshop] h3", { hasText: "Entregamos." });
  expect(Math.min(...(await lift(photo)))).toBeGreaterThan(0);
  await go("[data-workshop]", 1);
  await settled(photo);
});

test("la primera foto del taller muestra su texto aunque quede contra el borde de abajo", async ({ page }) => {
  for (const [width, height] of [[1200, 750], [2560, 1440], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(loader(page)).toHaveCount(0);
    await page.evaluate(() => {
      const { top } = document.querySelector("[data-workshop]")!.getBoundingClientRect();
      scrollTo({ top: top + scrollY, behavior: "instant" });
    });
    const first = page.locator("[data-workshop] li").first();
    await settled(first.locator("h3"));
    await expect(first.locator("p"), `${width}x${height}`).toHaveCSS("opacity", "1");
  }
});

test("con movimiento reducido los textos están a la vista desde el principio", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/nosotros");
  const title = page.getByRole("heading", { name: "Normas y certificaciones" });
  expect(await lift(title)).toEqual([0, 0, 0]);
  await expect(page.locator(".acompana").last()).toHaveCSS("opacity", "1");
});
