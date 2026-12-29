// Escribe un HTML por ruta con su título, descripción y datos para compartir, más sitemap y robots.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const base = "https://www.rolcka.com";
const pages = JSON.parse(await readFile(join(root, "src/data/pages.json"), "utf8"));
const template = await readFile(join(dist, "index.html"), "utf8");
const escape = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

if (!/<title>.*<\/title>/.test(template)) throw new Error("dist/index.html no tiene <title>");

for (const { path, es } of pages) {
  const url = base + path;
  const title = escape(es.title);
  const description = escape(es.description);
  const head = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="Rolcka" />`,
    `<meta property="og:locale" content="es_AR" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${base}/og.jpg" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
  ].join("\n    ");
  const out = join(dist, path, "index.html");
  await mkdir(dirname(out), { recursive: true });
  await writeFile(out, template.replace(/<title>.*<\/title>/, () => head));
}

const urls = pages.map(({ path }) => `  <url><loc>${base}${path}</loc></url>`).join("\n");
await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
);
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`);
console.log(`Metadatos escritos en ${pages.length} páginas.`);
