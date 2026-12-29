import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { Task } from "../components/TaskItem.tsx";
import { SCR1 } from "./SCR-1.tsx";

async function selectState(name: string) {
  await userEvent.selectOptions(screen.getByLabelText("モックの状態"), name);
}

describe("SCR-1 タスク一覧（モックデータ）", () => {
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

/** 画面の中の保存に前提のタスクを入れる（描画の前に呼ぶ） */
function seedTasks(tasks: Task[]) {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

/** 書くときの失敗を起こす（CLAUDE.md「保存の失敗」の形。restoreMocks で試験ごとに戻る） */
function failSetItem() {
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("保存できない");
  });
}

describe("SCR-1 タスク一覧（画面の中の保存）", () => {
  it("DRQ-1 取得: 画面を開くと画面の中の保存のタスクを表示する", () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    seedTasks([
      { taskTitle: "牛乳を買う", done: false },
      { taskTitle: "部屋を掃除する", done: true },
    ]);
    render(<SCR1 />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
    expect(
      (screen.getByRole("checkbox", { name: "部屋を掃除する" }) as HTMLInputElement).checked,
    ).toBe(true);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("DRQ-2 作成: 追加したタスクを画面の中の保存に書く", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    render(<SCR1 />);
    await userEvent.type(screen.getByLabelText("タスク名"), "牛乳を買う");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem("tasks") ?? "[]")).toEqual([
      { taskTitle: "牛乳を買う", done: false },
    ]);
  });

  it("DRQ-3 更新: 完了にした状態を画面の中の保存に書く", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    seedTasks([{ taskTitle: "牛乳を買う", done: false }]);
    render(<SCR1 />);
    await userEvent.click(screen.getByRole("checkbox", { name: "牛乳を買う" }));
    expect(JSON.parse(localStorage.getItem("tasks") ?? "[]")).toEqual([
      { taskTitle: "牛乳を買う", done: true },
    ]);
  });

  it("DRQ-4 削除: 削除した結果を画面の中の保存に書く", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    seedTasks([
      { taskTitle: "牛乳を買う", done: false },
      { taskTitle: "部屋を掃除する", done: false },
    ]);
    render(<SCR1 />);
    await userEvent.click(screen.getAllByRole("button", { name: "削除" })[0] as HTMLElement);
    expect(JSON.parse(localStorage.getItem("tasks") ?? "[]")).toEqual([
      { taskTitle: "部屋を掃除する", done: false },
    ]);
  });

  it("再読み込みの後も、書いた値で表示する", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    const first = render(<SCR1 />);
    await userEvent.type(screen.getByLabelText("タスク名"), "牛乳を買う");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    first.unmount();
    render(<SCR1 />);
    expect(screen.getByText("牛乳を買う")).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("通信のエラー: 画面を開く（読みの失敗）", () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    localStorage.setItem("tasks", "{"); // JSON.parse できない値
    render(<SCR1 />);
    expect(screen.getByRole("alert").textContent).toBe("タスクの一覧を表示できませんでした");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("通信のエラー: 追加する操作（書きの失敗）", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    render(<SCR1 />);
    failSetItem();
    await userEvent.type(screen.getByLabelText("タスク名"), "牛乳を買う");
    await userEvent.click(screen.getByRole("button", { name: "追加する" }));
    expect(screen.getByRole("alert").textContent).toBe("タスクを追加できませんでした");
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
  });

  it("通信のエラー: タスクを完了にする操作（書きの失敗）", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    seedTasks([{ taskTitle: "牛乳を買う", done: false }]);
    render(<SCR1 />);
    failSetItem();
    await userEvent.click(screen.getByRole("checkbox", { name: "牛乳を買う" }));
    expect(screen.getByRole("alert").textContent).toBe("タスクを完了にできませんでした");
    expect((screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement).checked).toBe(
      false,
    );
  });

  it("通信のエラー: タスクを削除する操作（書きの失敗）", async () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    seedTasks([{ taskTitle: "牛乳を買う", done: false }]);
    render(<SCR1 />);
    failSetItem();
    await userEvent.click(screen.getByRole("button", { name: "削除" }));
    expect(screen.getByRole("alert").textContent).toBe("タスクを削除できませんでした");
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });
});
