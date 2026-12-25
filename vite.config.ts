import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { SITE_URL } from "./src/data/site";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "site-url",
      // Sharing images need a full address. Until it is known, the paths stay relative to the site.
      transformIndexHtml: {
        order: "pre",
        handler: (html) => html.replaceAll("%SITE_URL%", (SITE_URL ?? "").replace(/\/$/, "")),
      },
    },
  ],
  // Three.js alone weighs more than the default limit; it loads after the text.
  build: { chunkSizeWarningLimit: 700 },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
