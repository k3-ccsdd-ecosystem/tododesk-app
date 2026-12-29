import { defineConfig, devices } from "@playwright/test";
import { defineBddConfig } from "playwright-bdd";
import { APP_URL } from "./scripts/e2e-data.ts";
import { STEPS } from "./scripts/inputs.ts";

// npm run e2e（scripts/e2e.ts）が、MVP のストーリーの .feature を渡す。
// 画面は、画面の中の保存で動く起動（npm run dev:storage）。BE は起動しない。前提のデータは Given のステップが入れる（scripts/e2e-data.ts）
const features = process.env.E2E_FEATURES?.split(",") ?? [];

export default defineConfig({
  testDir: defineBddConfig({ features, steps: [STEPS] }),
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  reporter: "list",
  use: {
    baseURL: APP_URL,
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    {
      command: "npm run dev:storage",
      url: APP_URL,
    },
  ],
});
