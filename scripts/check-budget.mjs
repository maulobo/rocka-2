// Controla el peso de lo compilado. Falla si algo se pasa del tope.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = process.argv[2] ?? "dist";
const files = readdirSync(DIST, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name));
const html = readFileSync(join(DIST, "index.html"), "utf8");

const scripts = files.filter((file) => file.endsWith(".js"));
// Lo que nombra el HTML se descarga siempre; el resto (la escena 3D) entra después.
const isInitial = (file) => html.includes(file.slice(DIST.length));
const gzipped = (list) => list.reduce((sum, file) => sum + gzipSync(readFileSync(file)).length, 0);

const initial = scripts.filter(isInitial);
const scene = scripts.filter((file) => !isInitial(file));
if (!initial.length || !scene.length) throw new Error("No encuentro el JS inicial o el de la escena 3D.");

const rows = [
  ["JS inicial (gzip)", gzipped(initial), 130_000],
  ["JS diferido: 3D y scroll (gzip)", gzipped(scene), 200_000],
  ["Imagen más pesada", Math.max(...files.filter((file) => /\.(webp|jpg|png)$/.test(file)).map((file) => statSync(file).size)), 280_000],
  ["dist completo", files.reduce((sum, file) => sum + statSync(file).size, 0), 10_000_000],
];
for (const [name, size, limit] of rows) {
  console.log(`${size > limit ? "✗" : "✓"} ${name}: ${(size / 1000).toFixed(0)} kB de ${limit / 1000} kB`);
}
if (rows.some(([, size, limit]) => size > limit)) process.exit(1);
