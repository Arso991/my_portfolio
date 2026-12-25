import { defineConfig } from "@playwright/test";

const PORT = 4173;

// The tests run against the built site: `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  workers: 2,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    locale: "fr-FR",
  },
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
