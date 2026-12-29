import { defineConfig } from "@playwright/test";

const PREVIEW = "http://localhost:4173";
const DEV = "http://localhost:4174";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  fullyParallel: true,
  workers: 4,
  reporter: [["list"]],
  use: { baseURL: PREVIEW, channel: "chromium" },
  projects: [
    { name: "desktop", testIgnore: /scene|performance/, use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      testIgnore: /scene|performance/,
      use: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true },
    },
    // La escena suelta, contra el servidor de desarrollo: importa los módulos sin compilar el sitio.
    { name: "scene", testMatch: /scene/, use: { baseURL: DEV, viewport: { width: 1200, height: 750 } } },
    // Al final y de a una: con otros tests corriendo, los tiempos no valen.
    {
      name: "performance",
      testMatch: /performance/,
      dependencies: ["desktop", "mobile", "scene"],
      fullyParallel: false,
      use: { viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: [
    { command: "node_modules/.bin/vite preview --port 4173 --strictPort", url: PREVIEW, reuseExistingServer: false },
    {
      command: "node_modules/.bin/vite --port 4174 --strictPort",
      // Caché propia: el servidor de desarrollo que uses vos no se entera de los tests.
      env: { VITE_CACHE_DIR: "node_modules/.vite-e2e" },
      url: `${DEV}/stills.html`,
      reuseExistingServer: false,
    },
  ],
});
