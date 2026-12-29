import { expect } from "@playwright/test";
import { openList, taskRows } from "./shared/tasks.ts";
import { Then, When } from "./shared/world.ts";

When("タスクの一覧を見る", async ({ page }) => {
  await openList(page);
});

Then("その 2 件のタスクが一覧に表示される", async ({ page, world }) => {
  await expect(taskRows(page)).toHaveCount(2);
  for (const title of world.seededTitles) {
    await expect(page.getByRole("checkbox", { name: title })).toBeVisible();
  }
});
