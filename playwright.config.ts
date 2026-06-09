import { defineConfig } from "@playwright/test";

const minimalVite = "examples/react-router-ssr/minimal-vite";

export default defineConfig({
  testDir: "e2e",
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:5173",
    trace: "on-first-retry",
  },
  webServer: {
    command: `npm run build && npm install --prefix ${minimalVite} && npm run dev --prefix ${minimalVite}`,
    url: "http://127.0.0.1:5173",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
