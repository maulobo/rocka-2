import type { Page } from "@playwright/test";

/**
 * La mayor diferencia de color (0 a 255) entre dos capturas del mismo tamaño.
 * Al volver a dibujar lo mismo, el navegador puede variar en 1: eso no es un cambio.
 */
export function difference(page: Page, a: Buffer, b: Buffer) {
  return page.evaluate(
    async (shots) => {
      const [one, two] = await Promise.all(
        shots.map(async (shot) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${shot}`)).blob());
          const c = new OffscreenCanvas(image.width, image.height).getContext("2d")!;
          c.drawImage(image, 0, 0);
          return c.getImageData(0, 0, image.width, image.height).data;
        }),
      );
      if (one.length !== two.length) return 255;
      return one.reduce((most, value, i) => Math.max(most, Math.abs(value - two[i])), 0);
    },
    [a.toString("base64"), b.toString("base64")],
  );
}
