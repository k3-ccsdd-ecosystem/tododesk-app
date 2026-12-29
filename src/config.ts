/**
 * 製品の名前（英小文字・数字・ハイフン。例: todo-app）。Electron の実行ファイルの名前と、画面の中の保存の置き場（%APPDATA%\<名前>）になる。
 * Electron の設定（scripts/electron/）も読むため、このファイルでは import.meta.env を読まない
 */
export const appName = "tododesk-app";
