import { useState } from "react";
import { designVar, part } from "../mock/design/parts.ts";

type Props = {
  /** 入力したタスクを追加する */
  onAdd: (taskTitle: string) => void;
};

/** タスク名を入力して追加する（SCR-1 の タスク名の入力, 追加する操作） */
export function TaskInputForm({ onAdd }: Props) {
  const [taskTitle, setTaskTitle] = useState("");

  // 入力検証: 51 文字以上のタスク名は追加しない（US-2-AC3）
  const add = () => {
    if (taskTitle.length >= 51) return;
    onAdd(taskTitle);
    setTaskTitle("");
  };

  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: designVar("space.md") }}>
      <label
        style={{ display: "flex", flexDirection: "column", gap: designVar("space.xs"), flex: 1 }}
      >
        タスク名
        <input
          type="text"
          className={part("文字の入力")}
          value={taskTitle}
          onChange={(event) => setTaskTitle(event.target.value)}
        />
      </label>
      <button type="button" className={part("主な操作")} onClick={add}>
        追加する
      </button>
    </div>
  );
}
