import mockData from "../../docs/03-ui/mock-data/SCR-1.json";
import { TaskInputForm } from "../components/TaskInputForm.tsx";
import type { Task } from "../components/TaskItem.tsx";
import { TaskList } from "../components/TaskList.tsx";
import { designVar } from "../mock/design/parts.ts";
import { MockStatePicker } from "../mock/MockStatePicker.tsx";
import { useMockState } from "../mock/useMockState.ts";

/**
 * SCR-1 タスク一覧。タスクの一覧を見て、追加・完了・削除を行う。
 * モックデータの状態を評価者が選び、操作は表示している値を画面の中で変える（構成規約「モック（段階 3）」）。
 */
export function SCR1() {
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: designVar("space.lg"),
        padding: designVar("space.lg"),
      }}
    >
      <MockStatePicker names={names} value={state} onChange={setState} />
      <TaskInputForm onAdd={add} />
      <TaskList tasks={tasks} onComplete={complete} onDelete={remove} />
    </div>
  );
}
