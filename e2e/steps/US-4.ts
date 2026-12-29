import { openList } from "./shared/tasks.ts";
import { When } from "./shared/world.ts";

When("そのうち 1 件を削除する", async ({ page }) => {
  await openList(page);
  await page.getByRole("button", { name: "削除" }).first().click();
});

When("そのタスクを削除する", async ({ page }) => {
  await openList(page);
  await page.getByRole("button", { name: "削除" }).first().click();
});
