import { test as base, createBdd } from "playwright-bdd";

/** シナリオ内でステップ間に引き継ぐ値 */
export type World = {
  /** Given で画面の中の保存に入れたタスクの名前（並びの順） */
  seededTitles: string[];
};

export const test = base.extend<{ world: World }>({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright のフィクスチャは第 1 引数の分割代入を要する
  world: async ({}, use) => {
    await use({ seededTitles: [] });
  },
});

export const { Given, When, Then } = createBdd(test);
