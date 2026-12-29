import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import pages from "../src/data/pages.json" with { type: "json" };
import redirects from "../src/data/redirects.json" with { type: "json" };

for (const { path, es } of pages) {
  test(`entrar directo a ${path}`, async ({ page, request }) => {
    const html = await (await request.get(path)).text();
    expect(html).toContain(`<title>${es.title}</title>`);
    expect(html).toContain(`content="${es.description.replaceAll("&", "&amp;")}"`);
    expect(html).toContain('property="og:image"');
    await page.goto(path);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(es.title);
  });
}

for (const { from, to, lang } of redirects) {
  test(`${from} lleva a ${to}`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to}$`));
    await expect(page.locator("html")).toHaveAttribute("lang", lang ?? "es");
  });
}

test("Vercel redirige igual que la app y no deja rutas en 404", () => {
  const vercel = JSON.parse(readFileSync("vercel.json", "utf8"));
  const expected = redirects.map(({ from, to, lang }) => ({
    source: from,
    destination: lang ? `${to}?lang=${lang}` : to,
    permanent: true,
  }));
  expect(vercel.redirects).toEqual(expected);
  // Un archivo de assets que ya no existe tiene que dar error, no la página de inicio guardada con ese nombre.
  expect(vercel.rewrites).toEqual([{ source: "/((?!assets/).*)", destination: "/index.html" }]);
});

test("?lang=en muestra inglés y no deja el parámetro en la dirección", async ({ page }) => {
  await page.goto("/nosotros?lang=en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveURL(/\/nosotros$/);
});

test("una ruta que no existe lo dice y ofrece salida", async ({ page }) => {
  await page.goto("/no-existe");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta página no existe.");
  await expect(page.getByRole("link", { name: "Ver equipos" })).toBeVisible();
});

test("al cambiar de página se vuelve arriba y Atrás conserva el lugar", async ({ page }) => {
  await page.goto("/servicios/alquiler");
  await page.evaluate(() => window.scrollTo(0, 600));
  await page.waitForTimeout(100);
  await page.evaluate(() => document.querySelector<HTMLAnchorElement>('footer a[href="/nosotros"]')!.click());
  await expect(page).toHaveURL(/\/nosotros$/);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await page.goBack();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(600);
});

test("el menú móvil se abre, se cierra con Escape y devuelve el foco", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "solo celular");
  await page.goto("/servicios");
  const button = page.getByRole("button", { name: "Menú" });
  await button.click();
  const menu = page.getByRole("dialog");
  for (const name of ["Servicios", "Equipos", "Empresa", "Hablemos"]) {
    await expect(menu.getByRole("link", { name })).toBeVisible();
  }
  await expect(menu.getByRole("button", { name: "English" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await menu.getByRole("link", { name: "Empresa" }).click();
  await expect(page).toHaveURL(/\/nosotros$/);
  await expect(menu).toBeHidden();
});

const PLANO = "rgb(28, 32, 40)";

test("si la página abre ya scrolleada, el menú tiene fondo", async ({ page }) => {
  // Como al recargar: la posición se repone apenas hay contenido, antes de que el menú escuche el scroll.
  await page.addInitScript(() => {
    new MutationObserver((_, observer) => {
      if (document.documentElement.scrollHeight < 2000) return;
      observer.disconnect();
      window.scrollTo(0, 700);
    }).observe(document, { childList: true, subtree: true });
  });
  await page.goto("/servicios/alquiler");
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(700);
  await expect(page.getByRole("banner")).toHaveCSS("background-color", PLANO);
});

test("sobre las imágenes fijas el menú también tiene fondo", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo({ top: innerHeight * 1.8, behavior: "instant" }));
  await page.waitForTimeout(100);
  await page.evaluate(() => window.scrollBy({ top: -120, behavior: "instant" }));
  await expect(page.getByRole("banner")).toHaveCSS("background-color", PLANO);
});

test("en una tableta el menú entra entero", async ({ page }) => {
  for (const width of [768, 820]) {
    await page.setViewportSize({ width, height: 1024 });
    for (const lang of ["es", "en"]) {
      await page.goto(`/servicios?lang=${lang}`);
      await page.evaluate(() => document.fonts.ready);
      const { right } = await page.locator("header nav").first().evaluate((nav) => nav.getBoundingClientRect().toJSON());
      expect(width - right, `${width} en ${lang}`).toBeGreaterThanOrEqual(16);
    }
  }
});
