import { expect, test } from "vitest";
import { whatsappUrl } from "../src/data/site";

test("whatsappUrl usa el número del sitio y codifica el texto", () => {
  expect(whatsappUrl()).toBe("https://wa.me/5492993323446");
  expect(whatsappUrl("a & b #1\nñ")).toBe(
    "https://wa.me/5492993323446?text=a%20%26%20b%20%231%0A%C3%B1",
  );
  expect(whatsappUrl(undefined, "123")).toBe("https://wa.me/123");
});
