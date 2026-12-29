// Electron Forge の設定（package.json の config.forge が指す）。Forge 8.1.2 の Vite のテンプレートの形で、インストーラを作らない（makers は空）。
// 画面は vite.config.ts（npm run dev・build と同じ設定）でビルドし、main process と preload は、このフォルダの設定でビルドする

import { FuseV1Options, FuseVersion } from "@electron/fuses";
import { FusesPlugin } from "@electron-forge/plugin-fuses";
import { VitePlugin } from "@electron-forge/plugin-vite";
import type { ForgeConfig } from "@electron-forge/shared-types";
import { appName } from "../../src/config.ts";

const config: ForgeConfig = {
  packagerConfig: {
    // 実行ファイルの名前（out/<appName>-<OS>-<CPU>/<appName>.exe）
    name: appName,
    asar: true,
  },
  rebuildConfig: {},
  makers: [],
  plugins: [
    new VitePlugin({
      build: [
        {
          entry: "scripts/electron/main.ts",
          config: "scripts/electron/vite.main.config.mts",
          target: "main",
        },
        {
          entry: "scripts/electron/preload.ts",
          config: "scripts/electron/vite.preload.config.mts",
          target: "preload",
        },
      ],
      renderer: [
        {
          name: "main_window",
          config: "vite.config.ts",
        },
      ],
    }),
    new FusesPlugin({
      version: FuseVersion.V1,
      [FuseV1Options.RunAsNode]: false,
      [FuseV1Options.EnableCookieEncryption]: true,
      [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
      [FuseV1Options.EnableNodeCliInspectArguments]: false,
      [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
      [FuseV1Options.OnlyLoadAppFromAsar]: true,
    }),
  ],
};

export default config;
