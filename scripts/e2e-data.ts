// E2E の前提のデータ（core の L161）: 画面仕様の「状態」で、その受け入れ条件を出所に持つ状態のモックデータの値を、
// Given のステップが Playwright の storageState で画面の中の保存（localStorage）に入れる
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { BrowserContext } from "@playwright/test";

/** E2E で開く画面（npm run dev:storage。CLAUDE.md の「ローカルでの起動」と同じポート）。画面の中の保存は、この origin のもの */
export const APP_URL = "http://localhost:5173";

/**
 * モックデータ（docs/03-ui/mock-data/<画面>.json）の、ある状態の表示データ（識別名ごとの値。行の並びは行の配列）。
 * 例: const { todos } = mockState("SCR-1", "3 件ある");
 */
export function mockState(
  screen: string,
  state: string,
  root = process.cwd(),
): Record<string, unknown> {
  const file = join(root, "docs", "03-ui", "mock-data", `${screen}.json`);
  const data = JSON.parse(readFileSync(file, "utf8")) as {
    states?: Record<string, Record<string, unknown>>;
  };
  const values = data.states?.[state];
  if (values === undefined) {
    throw new Error(`${screen} のモックデータに状態「${state}」が無い`);
  }
  return structuredClone(values);
}

/**
 * 前提のデータを、画面の中の保存に入れる。キーは識別名、値は JSON の文字列（CLAUDE.md の「画面の中の保存」）。
 * 同じシナリオの前の Given が入れた値は残し、同じキーは上書きする。画面を開く（page.goto）前に呼ぶ。
 * 例: await seedStorage(context, { todos });
 */
export async function seedStorage(
  context: Pick<BrowserContext, "storageState" | "setStorageState">,
  values: Record<string, unknown>,
  origin = APP_URL,
): Promise<void> {
  const state = await context.storageState();
  const current = state.origins.find((entry) => entry.origin === origin)?.localStorage ?? [];
  const items = new Map(current.map((item) => [item.name, item.value]));
  for (const [name, value] of Object.entries(values)) {
    items.set(name, JSON.stringify(value));
  }
  await context.setStorageState({
    cookies: state.cookies,
    origins: [
      ...state.origins.filter((entry) => entry.origin !== origin),
      { origin, localStorage: [...items].map(([name, value]) => ({ name, value })) },
    ],
  });
}
