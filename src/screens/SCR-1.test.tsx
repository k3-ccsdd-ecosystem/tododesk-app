import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SCR1 } from "./SCR-1.tsx";

async function selectState(name: string) {
  await userEvent.selectOptions(screen.getByLabelText("モックの状態"), name);
}

describe("SCR-1 タスク一覧", () => {
  it("US-1-AC1: 登録されているタスクが一覧に表示される", async () => {
    render(<SCR1 />);
    await selectState("タスクが 2 件ある");
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
  });

  it("US-1-AC2: タスクが無いときは一覧に何も表示されない", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件も無い");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("US-2-AC1: 追加したタスクが一覧に増える", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    await userEvent.type(screen.getByLabelText("タスク名"), "部屋を掃除する");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("US-2-AC2: タスクが 1 件も無い状態から追加する", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件も無い");
    await userEvent.type(screen.getByLabelText("タスク名"), "牛乳を買う");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
  });

  it("US-2-AC3: 51 文字以上のタスク名は追加されない", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    await userEvent.type(screen.getByLabelText("タスク名"), "あ".repeat(51));
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("US-3-AC1: タスクを完了にすると完了したタスクとして表示される", async () => {
    render(<SCR1 />);
    await selectState("完了していないタスクが 1 件ある");
    const checkbox = screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement;
    expect(checkbox.checked).toBe(false);
    await userEvent.click(checkbox);
    expect(checkbox.checked).toBe(true);
  });

  it("US-3-AC2: 1 件だけを完了にしてもほかのタスクは完了していないまま", async () => {
    render(<SCR1 />);
    await selectState("完了していないタスクが 2 件ある");
    await userEvent.click(screen.getByRole("checkbox", { name: "牛乳を買う" }));
    expect((screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement).checked).toBe(
      true,
    );
    expect(
      (screen.getByRole("checkbox", { name: "部屋を掃除する" }) as HTMLInputElement).checked,
    ).toBe(false);
  });

  it("US-4-AC1: 削除したタスクが一覧から消える", async () => {
    render(<SCR1 />);
    await selectState("タスクが 2 件ある");
    const deleteButtons = screen.getAllByRole("button", { name: "削除" });
    await userEvent.click(deleteButtons[0] as HTMLElement);
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(screen.getByText("部屋を掃除する")).toBeDefined();
    expect(screen.queryByText("牛乳を買う")).toBeNull();
  });

  it("US-4-AC2: 最後の 1 件を削除すると一覧に何も表示されない", async () => {
    render(<SCR1 />);
    await selectState("タスクが 1 件ある");
    await userEvent.click(screen.getByRole("button", { name: "削除" }));
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });
});
