import { expect, test, type Page } from "@playwright/test";

/** Fracción de píxeles pintados, su luminosidad media y cuántos son rojos, leídos del canvas. */
async function readPixels(page: Page) {
  return page.evaluate(() => {
    const source = document.querySelector("canvas")!;
    const flat = Object.assign(document.createElement("canvas"), { width: 300, height: 188 });
    const context = flat.getContext("2d")!;
    context.drawImage(source, 0, 0, 300, 188);
    const { data } = context.getImageData(0, 0, 300, 188);
    let solid = 0;
    let light = 0;
    let red = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 200) continue;
      solid++;
      light += (data[i] + data[i + 1] + data[i + 2]) / 765;
      if (data[i] > 150 && data[i + 1] < 60 && data[i + 2] < 60) red++;
    }
    return { solid: solid / (300 * 188), light: solid ? light / solid : 0, red };
  });
}

async function still(page: Page, p: number) {
  await page.goto(`/stills.html?p=${p}&w=1200&h=750`);
  await page.waitForSelector("body[data-ready='1']", { timeout: 8000 });
  return readPixels(page);
}

test("en el plano solo hay líneas", async ({ page }) => {
  expect((await still(page, 0)).solid).toBeLessThan(0.05);
});

for (const p of [0.32, 0.53, 0.78, 1]) {
  test(`dibuja la pileta en ${p}`, async ({ page }) => {
    expect((await still(page, p)).solid).toBeGreaterThan(0.05);
  });
}

test("el óxido termina en pintura clara", async ({ page }) => {
  const rust = await still(page, 0.4);
  const painted = await still(page, 0.6);
  expect(painted.light).toBeGreaterThan(rust.light + 0.25);
});

test("la maqueta se va llenando: cada momento suma a la planta", async ({ page }) => {
  // El techo rojo es de la nave nueva: aparece recién en el último.
  const red = [];
  for (const moment of ["arranque", "taller", "entrega", "naves"]) {
    await page.goto(`/stills.html?plant=${moment}&w=1200&h=750`);
    await page.waitForSelector("body[data-ready='1']", { timeout: 8000 });
    red.push((await readPixels(page)).red);
  }
  expect(red.slice(0, 3)).toEqual([0, 0, 0]);
  expect(red[3]).toBeGreaterThan(500);
});

test("destruir la escena libera todo", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (m) => ["error", "warning"].includes(m.type()) && problems.push(m.text()));
  page.on("pageerror", (e) => problems.push(e.message));
  await page.goto("/stills.html?idle=1");
  const left = await page.evaluate(async () => {
    const { createTankScene } = await import("/src/scene/TankScene.ts" as string);
    const result = [];
    for (let i = 0; i < 3; i++) {
      const canvas = document.createElement("canvas");
      const scene = createTankScene(canvas, { compact: true, onLost: () => result.push("lost") });
      scene.resize(600, 400);
      scene.setProgress(0.5);
      scene.renderOnce();
      scene.dispose();
      result.push(scene.stats().geometries);
    }
    return result;
  });
  expect(left).toEqual([0, 0, 0]);
  expect(problems.filter((t) => !/GPU stall|GL Driver Message/.test(t))).toEqual([]);
});
