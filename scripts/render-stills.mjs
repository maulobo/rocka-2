// Genera public/story, public/planta, public/equipment y public/og.jpg a partir de la escena 3D.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { createServer } from "vite";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const PORT = 4176;
const AT_ONCE = 4;

const steps = { plano: 0, fabricacion: 0.3, pintura: 0.53, equipos: 0.79, flota: 1 };
const moments = ["arranque", "taller", "entrega", "naves"];
const kinds = ["pileta-agitacion", "pileta-acumulacion", "bomba", "cisterna-gasoil", "cisterna-agua", "tanque", "tablero", "estructura", "skid", "piping", "modulo"];

const jobs = [
  ...Object.entries(steps).flatMap(([id, p]) => [
    { file: `story/${id}-wide.webp`, query: `p=${p}&w=1600&h=1000`, quality: 0.72 },
    { file: `story/${id}-tall.webp`, query: `p=${p}&w=750&h=1500`, quality: 0.72 },
  ]),
  ...moments.map((id) => ({ file: `planta/${id}.webp`, query: `plant=${id}&w=1200&h=760&d=143&sy=.02`, quality: 0.8 })),
  { file: "planta/portada-wide.webp", query: "plant=naves&w=2200&h=1080&a=-24&e=16&d=122&x=1.5&y=4&z=2", quality: 0.8 },
  { file: "planta/portada-tall.webp", query: "plant=naves&w=1000&h=1100&a=66&e=34&d=226&z=2&sx=.02", quality: 0.8 },
  ...kinds.flatMap((kind) =>
    ["line", "solid"].map((mode) => ({
      file: `equipment/${kind}-${mode}.webp`,
      query: `equipment=${kind}&mode=${mode}&w=960&h=720`,
      quality: 0.76,
    })),
  ),
  { file: "story/frente-wide.webp", query: "p=.525&w=1800&h=800&center=1", quality: 0.74 },
  { file: "story/frente-tall.webp", query: "p=.525&w=800&h=560&center=1", quality: 0.74 },
  { file: "og.jpg", query: "p=1&w=1200&h=630&logo=1", quality: 0.86, type: "image/jpeg" },
].filter(({ file }) => process.argv.length < 3 || process.argv.slice(2).some((part) => file.includes(part)));

const server = await createServer({
  root,
  cacheDir: "node_modules/.vite-stills",
  server: { port: PORT, strictPort: true, hmr: false },
  logLevel: "error",
});
await server.listen();
const browser = await chromium.launch({ channel: "chromium" });

try {
  const queue = [...jobs];
  let total = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let job; (job = queue.shift()); ) {
        const { file, query, quality, type = "image/webp" } = job;
        const page = await browser.newPage();
        await page.goto(`http://localhost:${PORT}/stills.html?${query}`);
        await page.waitForSelector("body[data-ready='1']", { timeout: 30_000 });
        const data = await page.evaluate(([t, q]) => window.exportStill(t, q), [type, quality]);
        await page.close();
        if (!data.startsWith(`data:${type}`)) throw new Error(`${file}: el navegador no pudo generar ${type}`);
        const bytes = Buffer.from(data.slice(data.indexOf(",") + 1), "base64");
        const out = join(root, "public", file);
        await mkdir(dirname(out), { recursive: true });
        await writeFile(out, bytes);
        total += bytes.length;
      }
    }),
  );
  console.log(`${jobs.length} imágenes, ${(total / 1024).toFixed(0)} kB en total.`);
} finally {
  await browser.close();
  await server.close();
}
