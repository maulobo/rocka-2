import { expect, test } from "@playwright/test";

// Irse mientras la escena se baja, se prepara o recién aparece.
for (const path of ["/", "/nosotros"]) {
  test(`salir de ${path} en cualquier momento no da errores`, async ({ page }) => {
    const problems: string[] = [];
    let wait = 0;
    page.on("pageerror", (e) => problems.push(`a los ${wait} ms: ${e.message}`));
    for (wait of [0, 40, 90, 160, 260, 340, 420]) {
      await page.goto(path);
      await page.waitForTimeout(wait);
      await page.evaluate(() => document.querySelector<HTMLAnchorElement>('footer a[href="/links"]')!.click());
      await expect(page.locator("canvas")).toHaveCount(0);
      await page.waitForTimeout(250);
    }
    expect(problems).toEqual([]);
  });
}
