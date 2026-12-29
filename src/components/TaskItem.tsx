import { designVar, part } from "../mock/design/parts.ts";

/** 一覧の 1 行のタスク（表示データの識別名 tasks[].taskTitle, tasks[].done） */
export type Task = { taskTitle: string; done: boolean };

type Props = {
  task: Task;
  /** タスクを完了にする操作。チェックの状態（完了か）を渡す */
  onComplete: (done: boolean) => void;
  /** タスクを削除する操作 */
  onDelete: () => void;
};

/** 一覧の 1 行のタスクを表示し、完了・削除を行う（SCR-1 の タスク名, タスクを完了にする操作, タスクを削除する操作） */
export function TaskItem({ task, onComplete, onDelete }: Props) {
  return (
    <li
      className={part("一覧の行")}
      style={{ display: "flex", alignItems: "center", gap: designVar("space.md") }}
    >
      <label style={{ display: "flex", alignItems: "center", gap: designVar("space.sm"), flex: 1 }}>
        <input
          type="checkbox"
          className={part("選ぶ入力")}
          checked={task.done}
          onChange={(event) => onComplete(event.target.checked)}
        />
        <span className={part("本文")}>{task.taskTitle}</span>
      </label>
      <button type="button" className={part("注意を要する操作")} onClick={onDelete}>
        削除
      </button>
    </li>
  );
}
