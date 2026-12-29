import { expect, test } from "@playwright/test";

test("el inicio carga en menos de 2,5 s con 4G y un procesador lento", async ({ browser }, info) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.goto("http://localhost:4173/", { waitUntil: "load" });
  await page.waitForTimeout(3000);
  const lcp = await page.evaluate(
    () =>
      new Promise<{ time: number; element: string }>((resolve) =>
        new PerformanceObserver((list) => {
          const last = list.getEntries().at(-1) as PerformanceEntry & { element?: Element };
          resolve({ time: last.startTime, element: last.element?.outerHTML.slice(0, 90) ?? "" });
        }).observe({ type: "largest-contentful-paint", buffered: true }),
      ),
  );
  info.annotations.push({ type: "LCP", description: `${Math.round(lcp.time)} ms, ${lcp.element}` });
  console.log(`LCP ${Math.round(lcp.time)} ms — ${lcp.element}`);
  expect(lcp.time).toBeLessThan(2500);
  await context.close();
});

for (const [name, path] of [["del inicio", "/"], ["de empresa", "/nosotros"]]) {
  test(`la historia ${name} corre a 55 cuadros por segundo o más`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("[data-story='3d']")).toBeAttached({ timeout: 15_000 });
    const frames = await page.evaluate(async () => {
      const story = document.querySelector<HTMLElement>("[data-story]")!;
      const length = story.offsetHeight - innerHeight;
      const DURATION = 6000;
      const gaps: number[] = [];
      await new Promise<void>((done) => {
        let start = 0;
        let last = 0;
        const tick = (now: number) => {
          start ||= now;
          if (last) gaps.push(now - last);
          last = now;
          const p = (now - start) / DURATION;
          scrollTo({ top: story.offsetTop + Math.min(1, p) * length, behavior: "instant" });
          if (p < 1) requestAnimationFrame(tick);
          else done();
        };
        requestAnimationFrame(tick);
      });
      gaps.sort((a, b) => a - b);
      return { fps: 1000 / (gaps.reduce((a, b) => a + b) / gaps.length), p95: gaps[Math.floor(gaps.length * 0.95)] };
    });
    console.log(`${path}: ${frames.fps.toFixed(1)} fps, 95 % de los cuadros en ${frames.p95.toFixed(1)} ms o menos`);
    expect(frames.fps).toBeGreaterThanOrEqual(55);
  });
}
