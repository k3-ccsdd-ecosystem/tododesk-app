# tododesk-app

簡易 ToDo アプリ tododesk（個人の利用者が、タスクの追加・完了・削除・一覧の 4 機能で自分 1 人分のタスクを PC の上のアプリから管理する。デスクトップアプリ）のアプリのリポジトリ。CCSDD エコシステム（Claude Code を前提にしたスペック駆動開発）の段階 3（UI 設計・モック）、段階 6（結合）、段階 7（非機能要件）、段階 12（リリース）の成果物、判定記録、コードを置く。

- ライセンス: LICENSE を置かない（全権利保留）

## 手順

手順はこの README に持たず、template-app の main の README にある。

- [1. 製品リポジトリの作り方](https://github.com/k3-ccsdd-ecosystem/template-app/blob/main/README.md#1-製品リポジトリの作り方)。製品の作業に使う手順:
  - 依存の導入: その 7
  - ローカルでの起動: モックデータで動かすのは `npm run dev`、画面の中の保存で動かすのは `npm run dev:storage`。ポートは [`CLAUDE.md`](./CLAUDE.md) の「ローカルでの起動」
  - Electron のアプリのビルドと起動: その 8 の `npm run package` と実行ファイル
  - 段階の進め方: その 10・11
- [4. core への追従](https://github.com/k3-ccsdd-ecosystem/template-app/blob/main/README.md#4-core-への追従)
- 雛形の暫定決定: template-app の [`docs/decisions-local.md`](https://github.com/k3-ccsdd-ecosystem/template-app/blob/main/docs/decisions-local.md)
