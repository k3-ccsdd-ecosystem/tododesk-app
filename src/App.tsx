import { SCR1 } from "./screens/SCR-1.tsx";

/** アプリのルート。表示する画面を切り替える（MVP は SCR-1 タスク一覧 のみ） */
export function App() {
  return (
    <main>
      <SCR1 />
    </main>
  );
}
