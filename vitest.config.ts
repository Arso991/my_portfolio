import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      pool: "vmThreads",
      maxWorkers: 4,
      include: ["tests/**/*.test.{ts,tsx,mjs}"],
      setupFiles: ["tests/support/setup.ts"],
      restoreMocks: true,
    },
  }),
);
