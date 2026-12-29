import type { BrowserContext, Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import { mockState, seedStorage } from "../../../scripts/e2e-data.ts";
import type { World } from "./world.ts";
import { Given, Then } from "./world.ts";

/** 画面仕様 SCR-1 の状態のモックデータの形（行の並び tasks。識別名 tasks[].taskTitle, tasks[].done） */
type TaskState = { tasks: { taskTitle: string; done: boolean }[] };

/**
 * Given の前提のデータを画面の中の保存に入れる。値と件数は、画面仕様 SCR-1 の「状態」の、
 * その状態のモックデータ（docs/03-ui/mock-data/SCR-1.json の states）の値をそのまま使う。
 * 入れたタスク名を world に引き継ぐ。画面を開く（openList）前に呼ぶ。
 */
export async function seedTasks(
  context: BrowserContext,
  world: World,
  state: string,
): Promise<void> {
  const { tasks } = mockState("SCR-1", state) as TaskState;
  await seedStorage(context, { tasks });
  world.seededTitles = tasks.map((task) => task.taskTitle);
}

/** 画面の中の保存で動く画面を開く（Given で入れた前提のデータを読む） */
export async function openList(page: Page): Promise<void> {
  await page.goto("/");
}

/** 一覧の各行（各行の完了の選ぶ入力。アクセシブル名はタスク名）。行の数 = 表示されるタスクの件数 */
export function taskRows(page: Page): Locator {
  return page.getByRole("checkbox");
}

Given("タスクが 2 件ある", async ({ context, world }) => {
  await seedTasks(context, world, "タスクが 2 件ある");
});

Given("タスクが 1 件ある", async ({ context, world }) => {
  await seedTasks(context, world, "タスクが 1 件ある");
});

Given("タスクが 1 件も無い", async ({ context, world }) => {
  await seedTasks(context, world, "タスクが 1 件も無い");
});

Then("タスクが 1 件も表示されない", async ({ page }) => {
  await expect(taskRows(page)).toHaveCount(0);
});

Then("一覧に表示されるタスクが 1 件になる", async ({ page }) => {
  await expect(taskRows(page)).toHaveCount(1);
});
