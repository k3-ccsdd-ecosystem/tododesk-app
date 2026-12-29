/**
 * 画面のデータの出所（モックと画面の中の保存の切り替え。core の L160）。
 * - 設定値 VITE_DATA_SOURCE（mock / storage）があれば、それに従う
 * - 無ければ Vite のモードで決める: npm run dev（development）と単体試験（test）はモックデータ、
 *   npm run dev:storage（storage）、npm run build（production）、Electron（vite.config.ts が storage にする）は画面の中の保存
 * 画面のコードは、置き換えの後もモックの部品とモックデータを残し、この値で使い分ける（CLAUDE.md の「モックと画面の中の保存の切り替え」）
 */
export type DataSource = "mock" | "storage";

export function dataSource(): DataSource {
  const explicit = import.meta.env.VITE_DATA_SOURCE;
  if (explicit === "mock" || explicit === "storage") return explicit;
  const mode = import.meta.env.MODE;
  return mode === "development" || mode === "test" ? "mock" : "storage";
}

/** 画面がモックデータで動くか */
export function isMock(): boolean {
  return dataSource() === "mock";
}
