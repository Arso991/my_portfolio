import { defineConfig } from "@playwright/test";

const PORT = 4173;

// The tests run against the built site: `npm run build` first.
export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 3,
  reporter: "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    channel: "chrome",
    locale: "fr-FR",
    colorScheme: "light",
    // The real graphics card: without it the 3D is drawn by the processor, ten times slower.
    launchOptions: { args: ["--use-angle=vulkan", "--enable-gpu", "--ignore-gpu-blocklist"] },
  },
  webServer: {
    command: `npm run preview -- --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
  },
});
