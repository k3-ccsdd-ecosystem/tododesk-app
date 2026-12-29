import { designVar } from "../mock/design/parts.ts";
import { type Task, TaskItem } from "./TaskItem.tsx";

// 行の並びは表示専用で、行の中に保持する状態が無い。行の並びに同じタスク名が入りうるため、
// index ではなく、タスクの実体ごとに安定した鍵を振る。
const taskIds = new WeakMap<Task, number>();
let nextTaskId = 0;

function taskKey(task: Task): number {
  let id = taskIds.get(task);
  if (id === undefined) {
    id = nextTaskId;
    nextTaskId += 1;
    taskIds.set(task, id);
  }
  return id;
}

type Props = {
  tasks: Task[];
  /** 行の位置とチェックの状態（完了か）で、そのタスクを完了にする */
  onComplete: (index: number, done: boolean) => void;
  /** 行の位置で、そのタスクを削除する */
  onDelete: (index: number) => void;
};

/** 登録されているタスクを 1 件 1 行で一覧表示する（SCR-1 の タスクの一覧） */
export function TaskList({ tasks, onComplete, onDelete }: Props) {
  return (
    <ul
      style={{
        margin: 0,
        padding: 0,
        listStyle: "none",
        display: "flex",
        flexDirection: "column",
        gap: designVar("space.sm"),
      }}
    >
      {tasks.map((task, index) => (
        <TaskItem
          key={taskKey(task)}
          task={task}
          onComplete={(done) => onComplete(index, done)}
          onDelete={() => onDelete(index)}
        />
      ))}
    </ul>
  );
}
