// Electron の main process。画面（vite.config.ts でビルドした画面）を 1 つの窓に開く
import path from "node:path";
import { app, BrowserWindow } from "electron";
import { appName } from "../../src/config.ts";

// Electron Forge の Vite のプラグインが、ビルドの時に値を入れる
declare const MAIN_WINDOW_VITE_DEV_SERVER_URL: string | undefined;
declare const MAIN_WINDOW_VITE_NAME: string;

// 画面の中の保存（localStorage）の置き場を、製品ごとに分ける（<appData>/<appName>。Windows は %APPDATA%\<appName>）。ready の前に決める
app.setName(appName);
app.setPath("userData", path.join(app.getPath("appData"), appName));

function createWindow(): void {
  const window = new BrowserWindow({
    width: 1024,
    height: 768,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
    },
  });
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    void window.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
  } else {
    void window.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }
}

app.on("ready", createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
