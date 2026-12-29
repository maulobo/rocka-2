import { expect, test, type Page } from "@playwright/test";

const STEPS = [
  { at: 0.02, title: "Si tenés un plano, lo fabricamos." },
  { at: 0.28, title: "Fabricación propia" },
  { at: 0.5, title: "Arenado y pintura" },
  { at: 0.7, title: "Alquiler y venta" },
  { at: 0.99, title: "17 piletas en 3 meses" },
];

const story = (page: Page) => page.locator("[data-story]");
const heading = (page: Page, name: string) => page.getByRole("heading", { name, exact: true });

async function scrollToProgress(page: Page, p: number) {
  await page.evaluate((p) => {
    const section = document.querySelector<HTMLElement>("[data-story]")!;
    window.scrollTo({ top: section.offsetTop + p * (section.offsetHeight - window.innerHeight), behavior: "instant" });
  }, p);
}

function collectProblems(page: Page) {
  const problems: string[] = [];
  page.on("pageerror", (e) => problems.push(e.message));
  page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
  return problems;
}

test("recorre los cinco pasos, de a un texto por vez", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/");
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  for (const { at, title } of STEPS) {
    await scrollToProgress(page, at);
    await expect(heading(page, title)).toBeVisible();
    for (const other of STEPS) {
      if (other.title !== title) await expect(heading(page, other.title)).toBeHidden();
    }
  }
  await expect(page.locator("[data-count]")).toHaveText("17");
  expect(problems).toEqual([]);
});

test("el título se lee sin esperar al 3D", async ({ page }) => {
  await page.route(/TankScene.*\.js/, () => {});
  await page.goto("/");
  await expect(heading(page, STEPS[0].title)).toBeVisible();
  await expect(story(page)).toHaveAttribute("data-story", "loading");
});

test("scrollear antes de que llegue el 3D", async ({ page }) => {
  await page.route(/TankScene.*\.js/, async (route) => {
    await new Promise((ok) => setTimeout(ok, 2000));
    await route.continue();
  });
  await page.goto("/");
  await scrollToProgress(page, 0.5);
  await expect(heading(page, "Arenado y pintura")).toBeVisible();
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  await expect(heading(page, "Arenado y pintura")).toBeVisible();
});

test("volver al inicio no acumula escenas", async ({ page }) => {
  const problems = collectProblems(page);
  await page.goto("/");
  for (let i = 0; i < 3; i++) {
    await expect(page.locator("[data-story='3d'] canvas")).toHaveCount(1, { timeout: 15_000 });
    await page.evaluate(() => document.querySelector<HTMLAnchorElement>('footer a[href="/links"]')!.click());
    await expect(page.locator("canvas")).toHaveCount(0);
    await page.goBack();
  }
  await expect(page.locator("canvas")).toHaveCount(1);
  expect(problems).toEqual([]);
});

test("con el teclado se llega al link del paso que se ve", async ({ page }) => {
  await page.goto("/");
  await scrollToProgress(page, 0.28);
  await expect(page.getByRole("link", { name: "Ver fabricación" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Ver arenado y pintura" })).toBeHidden();
  await page.getByRole("link", { name: "Ver fabricación" }).click();
  await expect(page).toHaveURL(/\/servicios\/fabricacion$/);
});

test("sin scroll horizontal", async ({ page }) => {
  await page.goto("/");
  await scrollToProgress(page, 1);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

const progress = (page: Page) =>
  page.evaluate(() => {
    const section = document.querySelector<HTMLElement>("[data-story]")!;
    return (window.scrollY - section.offsetTop) / (section.offsetHeight - window.innerHeight);
  });

for (const [name, from, to] of [
  ["girar el celular", { width: 390, height: 844 }, { width: 844, height: 390 }],
  ["cambiar el alto de la ventana", { width: 1440, height: 900 }, { width: 1440, height: 600 }],
] as const) {
  test(`${name} no cambia de paso`, async ({ page }) => {
    await page.setViewportSize(from);
    await page.goto("/");
    await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
    for (const p of [0.3, 0.7, 0.95]) {
      await page.setViewportSize(from);
      await scrollToProgress(page, p);
      await page.waitForTimeout(300);
      for (const size of [to, from]) {
        await page.setViewportSize(size);
        await page.waitForTimeout(300);
        expect(Math.abs((await progress(page)) - p), `${p} en ${size.width} × ${size.height}`).toBeLessThan(0.02);
      }
    }
  });
}

test("la historia no se congela si el navegador junta dos avisos de visibilidad", async ({ page }) => {
  await page.addInitScript(() => {
    const Native = window.IntersectionObserver;
    window.IntersectionObserver = class extends Native {
      constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super(callback, options);
        // Repite cada aviso como llega a veces al girar la pantalla: primero uno viejo, después el actual.
        document.addEventListener("avisos-juntos", () => {
          const target = document.querySelector("[data-story]")!;
          const entry = (isIntersecting: boolean) => ({ isIntersecting, target }) as unknown as IntersectionObserverEntry;
          callback([entry(false), entry(true)], this);
        });
      }
    };
  });
  await page.goto("/");
  await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
  await page.evaluate(() => document.dispatchEvent(new Event("avisos-juntos")));
  await scrollToProgress(page, 0.5);
  await expect(heading(page, "Arenado y pintura")).toBeVisible();
});
