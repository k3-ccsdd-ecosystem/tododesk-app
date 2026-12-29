import { expect } from "@playwright/test";
import { openList, seedTasks } from "./shared/tasks.ts";
import { Given, Then, When } from "./shared/world.ts";

Given("完了していないタスクが 1 件ある", async ({ context, world }) => {
  await seedTasks(context, world, "完了していないタスクが 1 件ある");
});

Given("完了していないタスクが 2 件ある", async ({ context, world }) => {
  await seedTasks(context, world, "完了していないタスクが 2 件ある");
});

When("そのタスクを完了にする", async ({ page, world }) => {
  await openList(page);
  await page.getByRole("checkbox", { name: world.seededTitles[0] }).check();
});

When("そのうち 1 件を完了にする", async ({ page, world }) => {
  await openList(page);
  await page.getByRole("checkbox", { name: world.seededTitles[0] }).check();
});

Then("そのタスクが完了したタスクとして一覧に表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.seededTitles[0] })).toBeChecked();
});

Then("その 1 件が完了したタスクとして一覧に表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.seededTitles[0] })).toBeChecked();
});

Then("もう 1 件は完了していないタスクとして一覧に表示される", async ({ page, world }) => {
  await expect(page.getByRole("checkbox", { name: world.seededTitles[1] })).not.toBeChecked();
});
