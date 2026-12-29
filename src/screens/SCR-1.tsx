import { useState } from "react";
import mockData from "../../docs/03-ui/mock-data/SCR-1.json";
import { TaskInputForm } from "../components/TaskInputForm.tsx";
import type { Task } from "../components/TaskItem.tsx";
import { TaskList } from "../components/TaskList.tsx";
import { isMock } from "../mock/data-source.ts";
import { designVar, part } from "../mock/design/parts.ts";
import { MockStatePicker } from "../mock/MockStatePicker.tsx";
import { useMockState } from "../mock/useMockState.ts";

/**
 * 画面の中の保存のキー。行の並びの識別名 tasks（表示データ tasks[].taskTitle, tasks[].done）。
 * CLAUDE.md「画面の中の保存（段階 6）」のキーの決まり。
 */
const STORAGE_KEY = "tasks";

/**
 * SCR-1 タスク一覧。タスクの一覧を見て、追加・完了・削除を行う。
 * 表示データを受け取って描く部分（SCR1View）と、表示データを用意する部分（モックと画面の中の保存）に分け、
 * 起動のデータの出所（isMock）でどちらかを返す（CLAUDE.md「モックと画面の中の保存の切り替え」）。
 */
export function SCR1() {
  return isMock() ? <SCR1Mock /> : <SCR1Storage />;
}

/** モックデータの部分（段階 3）。評価者が状態を選び、操作は表示している値を画面の中で変える。 */
function SCR1Mock() {
  const { names, state, setState, values, setValues } = useMockState(mockData);
  const tasks = values.tasks as Task[];

  const add = (taskTitle: string) => {
    setValues({ ...values, tasks: [...tasks, { taskTitle, done: false }] });
  };
  const complete = (index: number, done: boolean) => {
    setValues({
      ...values,
      tasks: tasks.map((task, i) => (i === index ? { ...task, done } : task)),
    });
  };
  const remove = (index: number) => {
    setValues({ ...values, tasks: tasks.filter((_, i) => i !== index) });
  };

  return (
    <>
      <MockStatePicker names={names} value={state} onChange={setState} />
      <SCR1View tasks={tasks} onAdd={add} onComplete={complete} onDelete={remove} />
    </>
  );
}

/** 画面の中の保存から読んだ、タスクの一覧と、読む失敗の表示（「通信のエラー」の「画面を開く」の行）。 */
function loadTasks(): { tasks: Task[]; error?: string } {
  let text: string | null;
  try {
    text = localStorage.getItem(STORAGE_KEY);
  } catch {
    return { tasks: [], error: "タスクの一覧を表示できませんでした" };
  }
  if (text === null) return { tasks: [] };
  try {
    return { tasks: JSON.parse(text) as Task[] };
  } catch {
    return { tasks: [], error: "タスクの一覧を表示できませんでした" };
  }
}

/**
 * 画面の中の保存の部分（段階 6）。開くときに localStorage を読み、操作で変えた値を書く。
 * 読み書きの失敗は、画面仕様の「通信のエラー」の契機の行の表示を出す（CLAUDE.md「保存の失敗」）。
 */
function SCR1Storage() {
  const [loaded] = useState(loadTasks);
  const [tasks, setTasks] = useState<Task[]>(loaded.tasks);
  const [addError, setAddError] = useState<string>();
  const [completeError, setCompleteError] = useState<string>();
  const [deleteError, setDeleteError] = useState<string>();

  const add = (taskTitle: string) => {
    const next = [...tasks, { taskTitle, done: false }];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setAddError("タスクを追加できませんでした");
      return;
    }
    setAddError(undefined);
    setTasks(next);
  };
  const complete = (index: number, done: boolean) => {
    const next = tasks.map((task, i) => (i === index ? { ...task, done } : task));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setCompleteError("タスクを完了にできませんでした");
      return;
    }
    setCompleteError(undefined);
    setTasks(next);
  };
  const remove = (index: number) => {
    const next = tasks.filter((_, i) => i !== index);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      setDeleteError("タスクを削除できませんでした");
      return;
    }
    setDeleteError(undefined);
    setTasks(next);
  };

  return (
    <SCR1View
      tasks={tasks}
      onAdd={add}
      onComplete={complete}
      onDelete={remove}
      loadError={loaded.error}
      addError={addError}
      completeError={completeError}
      deleteError={deleteError}
    />
  );
}

type SCR1ViewProps = {
  tasks: Task[];
  onAdd: (taskTitle: string) => void;
  onComplete: (index: number, done: boolean) => void;
  onDelete: (index: number) => void;
  /** 「通信のエラー」の表示（画面の中の保存の読み書きの失敗。モックでは undefined） */
  loadError?: string;
  addError?: string;
  completeError?: string;
  deleteError?: string;
};

/** 表示データを受け取って描く部分。入力領域と一覧領域を縦に並べる。 */
function SCR1View({
  tasks,
  onAdd,
  onComplete,
  onDelete,
  loadError,
  addError,
  completeError,
  deleteError,
}: SCR1ViewProps) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: designVar("space.lg"),
        padding: designVar("space.lg"),
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs") }}>
        <TaskInputForm onAdd={onAdd} />
        {addError ? (
          <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
            {addError}
          </p>
        ) : null}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs") }}>
        {loadError ? (
          <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
            {loadError}
          </p>
        ) : null}
        {completeError ? (
          <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
            {completeError}
          </p>
        ) : null}
        {deleteError ? (
          <p role="alert" className={part("違反時の表示")} style={{ margin: 0 }}>
            {deleteError}
          </p>
        ) : null}
        <TaskList tasks={tasks} onComplete={onComplete} onDelete={onDelete} />
      </div>
    </div>
  );
}
