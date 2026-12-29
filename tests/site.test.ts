import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { whatsappUrl } from "../src/data/site";

test("whatsappUrl usa el número del sitio y codifica el texto", () => {
  expect(whatsappUrl()).toBe("https://wa.me/5492993323446");
  expect(whatsappUrl("a & b #1\nñ")).toBe(
    "https://wa.me/5492993323446?text=a%20%26%20b%20%231%0A%C3%B1",
  );
  expect(whatsappUrl(undefined, "123")).toBe("https://wa.me/123");
});

test("Vercel deja guardar en el navegador lo que no cambia", () => {
  const { headers } = JSON.parse(readFileSync("vercel.json", "utf8"));
  const cache = (path: string) =>
    headers.find(({ source }: { source: string }) => new RegExp(`^${source}$`).test(path))?.headers[0].value;
  expect(cache("/assets/index-abc123.js")).toMatch(/max-age=31536000, immutable/);
  for (const path of ["/fotos/a.webp", "/equipment/a.webp", "/story/a.webp"]) {
    expect(cache(path), path).toMatch(/max-age=3600, stale-while-revalidate/);
  }
  expect(cache("/nosotros")).toBeUndefined();
});
