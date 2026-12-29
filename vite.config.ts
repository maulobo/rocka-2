import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react-swc";
import { defineConfig, type Plugin } from "vite";

const TEXT: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
};

/**
 * Hace que `vite preview` se comporte como Vercel: sirve dist/ruta/index.html en /ruta
 * y comprime los textos, para que los tiempos de carga medidos sean los reales.
 */
function likeVercel(): Plugin {
  return {
    name: "like-vercel",
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const [path, query] = (req.url ?? "/").split("?");
        const clean = path.replace(/\/+$/, "");
        if (clean && !clean.includes("..") && existsSync(join("dist", clean, "index.html"))) {
          req.url = `${clean}/index.html${query ? `?${query}` : ""}`;
        }
        const file = (req.url ?? "/").split("?")[0].replace(/\/$/, "/index.html");
        const type = TEXT[extname(file)];
        if (!type || file.includes("..") || !existsSync(join("dist", file))) return next();
        res.setHeader("Content-Type", `${type}; charset=utf-8`);
        res.setHeader("Content-Encoding", "gzip");
        res.end(gzipSync(readFileSync(join("dist", file))));
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  cacheDir: process.env.VITE_CACHE_DIR,
  plugins: [react(), tailwindcss(), likeVercel()],
});
