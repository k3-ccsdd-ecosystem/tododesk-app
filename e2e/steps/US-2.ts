import { expect } from "@playwright/test";
import { openList, taskRows } from "./shared/tasks.ts";
import { Then, When } from "./shared/world.ts";

When("タスクを 1 件追加する", async ({ page }) => {
  await openList(page);
  await page.getByLabel("タスク名").fill("新しいタスク");
  await page.getByRole("button", { name: "追加する" }).click();
});

When("51 文字のタスク名を入力してタスクを追加しようとする", async ({ page }) => {
  await openList(page);
  await page.getByLabel("タスク名").fill("あ".repeat(51));
  await page.getByRole("button", { name: "追加する" }).click();
});

Then("一覧に表示されるタスクが 2 件になる", async ({ page }) => {
  await expect(taskRows(page)).toHaveCount(2);
});

Then("一覧に表示されるタスクが 1 件のままになる", async ({ page }) => {
  await expect(taskRows(page)).toHaveCount(1);
});
