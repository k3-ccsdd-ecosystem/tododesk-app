import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// 画面の設定。npm run dev・build・test と、Electron Forge（scripts/electron/forge.config.ts）の画面のビルドと開発時の起動が使う
export default defineConfig((env) => ({
  // Forge から読まれたとき（Forge は configEnv に forgeConfig を足す）は、Electron の画面を、画面の中の保存で動かす（src/mock/data-source.ts）
  ...("forgeConfig" in env ? { mode: "storage" } : {}),
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: true,
  },
  test: {
    environment: "jsdom",
    reporters: ["verbose"],
    unstubGlobals: true,
    unstubEnvs: true,
    restoreMocks: true,
    include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.ts"],
    setupFiles: ["src/test/setup.ts"],
  },
}));
