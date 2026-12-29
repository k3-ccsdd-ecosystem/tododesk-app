# template-app の暫定決定

template-app の構築で、管理リポジトリの決定事項（D 系）、core の暫定決定（core の `docs/explanation/decisions-local.md`、L 系）、template-spec の暫定決定（T 系）に書かれていない部分を埋めた暫定の決定。拒否・変更の提案は、該当する番号を挙げて、改善提案として core の Issue（ラベル `backlog`。core の決定 L417）に積む。

この文書は、GitHub のテンプレートから作った製品リポジトリにもコピーされる。製品リポジトリでは消してよい。

この文書の構成:

1. 技術
2. 骨組みと書き方
3. ローカルでの起動と E2E
4. CI
5. ruleset
6. ライセンスと製品リポジトリの作成
7. core の配布物
8. UI デザインの部品

表の「関連」は関係する上位の決定、「見直し」は決定を見直す時期。理由は各表の下に番号ごとに書く。TA41 までは写し元の template-fe の暫定決定（TF 系）と同じ番号で、アプリに当たらない決定（BE、API の型の生成、計装）の番号は使わない。TA42 からは、この雛形で足した決定。

## 1. 技術

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA1 | 画面は React 19 + Vite 8 + TypeScript 5.9。単体試験は Vitest 4 + Testing Library + jsdom、lint と整形は Biome 2 | D13、D29 | 依存の定期更新時 |
| TA3 | E2E は Playwright（Chromium だけ）と playwright-bdd | D29 | 段階 6 の縦断の後 |
| TA4 | 依存は版を固定して入れ、`package-lock.json` をコミットする | D13 | 依存の定期更新時 |
| TA42 | デスクトップアプリは Electron 45.8.2 と Electron Forge 8.1.2（Vite のプラグインと FusesPlugin）で作る。`npm run package`（`electron-forge package`）で実行ファイルを作り、インストーラは作らない（`makers` は空）。`package.json` の `main` は `.vite/build/main.cjs`、preload は `preload.cjs`。`"type": "module"` は残す | TA1、TA4 | Forge の Vite のプラグインが experimental でなくなったとき、または Electron か Forge の版を上げるとき |
| TA47 | 開発時の依存 `node-gyp` を、`package.json` の `overrides` で 13.2.0 にする（`tar` が 8 系になる） | TA4、TA42 | `@electron/rebuild` か Electron Forge が、脆弱性の公表の無い `tar` を使う `node-gyp` を求める版を出したとき（`overrides` を外す） |

- TA1: 版は作成時の各ツールの最新の安定版。TypeScript は 5 系にする（写し元の作成時の依存の peerDependencies に合わせた）。Vitest は D13 の 4 系（core と同じ 4.1.12）にする。jsdom は Testing Library で画面を描画する DOM の環境で、31 系は Node.js 24.15 以上を求めるため、`package.json` の `engines` を `>=24.15` にする
- TA3: ブラウザを 1 つにして、CI と手元のブラウザの導入をそろえる。playwright-bdd は `.feature` から Playwright の試験を生成し、Scenario のタグ（`@US-<n>-AC<m>`）を試験のタグにする
- TA4: 雛形から作った製品リポジトリで、CI と手元が同じ版で動く
- TA42: 画面を React + Vite のまま、デスクトップアプリにできる。Forge の Vite のプラグインは、公式の文書で experimental（マイナーの版でも壊れうる）のため、`electron`、`@electron-forge/cli`・`plugin-vite`・`plugin-fuses`・`shared-types`、`@electron/fuses` の版を固定する。Forge 8.1.2 は main process を `main.cjs` に出し、`main` を `.vite/build/main.js`（公式の文書の頁の例）にすると `electron-forge package` が失敗する。`"type": "module"` のままでも `main.cjs` と `preload.cjs` を出し、`scripts/` のスクリプト（`import.meta.url` を使う）をそのまま動かせる。インストーラと正式な配布はしない（所有者が手元の PC でビルドして起動する）。Electron の本体は `npm install` では取らず、最初に `npm start` か `npm run package` を実行したときに取る
- TA47: Electron Forge 8.1.2 が使う `@electron/rebuild` 4.2.1 は `node-gyp` `^12.2.0` を、`node-gyp` 12 系は `tar` `^7.5.4` を求め、入る `tar` 7.5.24（7 系の最新）に、`npm audit` が high の脆弱性の公表を 22 件示す（脆弱な範囲は 8.0.1 以下）。2026-12-30 の時点で、Electron Forge、`@electron/rebuild`、`node-gyp` 12 系に直った版が無い。`node-gyp` 13.2.0 は `tar` `^8.0.2` を求め、`npm audit` が 0 件になる。`@electron/rebuild` の求める範囲の外の版のため、依存の導入、lint、型検査、単体試験、ビルド、`npm run package` と、作った実行ファイルの起動で確かめた。`node-gyp` 13.2.0 の求める Node.js（`^22.22.2 || ^24.15.0 || >=26.0.0`）は、README の前提の Node.js 24（24.15 以上）を含む（`engines` の `>=24.15` が許す Node.js 25 は含まない）

## 2. 骨組みと書き方

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA5 | 画面の切り替えは、ルーティングのライブラリを使わず、`src/App.tsx` の状態で行う | — | URL で画面を開く必要が出たとき |
| TA6 | モックの画面は、モックデータの JSON を import して `useMockState` で状態を持ち、`MockStatePicker` で評価者が状態を選ぶ。`useMockState` は選んだ状態の表示データの写しを返し、画面の操作は `setValues` でその値を変える（状態の選択とモックデータは変えない） | L77、L110 | 段階 3 のモック評価の後 |
| TA7 | 相対パスの import に拡張子を付け（Biome の `useImportExtensions`）、型の除去で消せる構文だけを使う（TypeScript の `erasableSyntaxOnly`） | — | — |
| TA25 | 画面仕様の表示データの識別名は、英語の lowerCamelCase で画面の中で一意にする | — | 段階 3 の縦断の後 |
| TA26 | 試験の出力は試験名ごと（Vitest の verbose）にし、`npm run e2e` は開始の日時を出す | — | — |
| TA43 | Electron の設定（`scripts/electron/forge.config.ts`。`package.json` の `config.forge` が指す）、main process（`main.ts`）、preload（`preload.ts`）、main process と preload の Vite の設定（`vite.main.config.mts`、`vite.preload.config.mts`）は `scripts/electron/` に置く。画面の Vite の設定は `vite.config.ts` 1 つを Forge と共有し、Forge から読まれたときはモードを `storage` にする | TA42 | Forge の設定の置き場の決まりが変わったとき |

- TA5: 依存を増やさない。画面遷移（3-3 の「遷移」）は状態の切り替えで再現でき、E2E は利用者と同じく最初の画面から操作する
- TA6: L77 の「動くモックはこのファイルを読み込み、評価者が状態を選べる」の最小の形。JSON を import すると表示データの識別名が型になり、画面とモックデータの食い違いを型検査で見つけられる。件数の変わる操作は決まった状態の切り替えで表せないため、状態は表示の初期値にし、操作の結果は画面の中で作る（L110）。状態を選んだときに値を初期値へ戻す処理は部品に置き、画面ごとに書かない。写しにするのは、画面が値を書き換えてもモックデータと初期値が変わらないようにするため
- TA7: `scripts/` は Node.js が型の除去で直接実行し、拡張子の無い import を解決しない。`src/` も同じ書き方にそろえる
- TA25: 3-3 は識別名を「構成規約の命名」で付ける（core の ccsdd-ui-mock skill）。モックデータの JSON のキーと、コードの変数と、画面の中の保存のキー（TA44）に同じ名前を通す
- TA26: 試験名ごとの合否と開始時刻（`Start at`）、E2E の開始の日時（`E2E の開始:`）を、試験結果と E2E 結果の「実行日時」と「結果」に転記できるようにする
- TA43: `scripts/` は雛形に合わせるファイルで、配る settings の Edit の deny（`scripts/**`）に覆われ、製品の実装ループが変えられない。`src/` の外に置くと、画面のエントリ `src/main.tsx`（骨組み）と名前が並ばず、トークン以外の値の検査（TA32）の対象にもならない。Forge は `config.forge` が指す `.ts` の設定を読める。画面の設定を 1 つにすると、ブラウザ、E2E、Electron で同じ画面のビルドになる。モードを変えるのは、Forge が開発時の起動で `development` を渡し、そのままでは画面がモックデータで動くため（TA44）。Forge は Vite の設定の関数に渡す値に `forgeConfig` を足すので、その有無で見分ける

## 3. ローカルでの起動と E2E

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA35 | E2E のステップの定義は `e2e/steps/US-<n>.ts`、ストーリーをまたいで共有するステップの定義と関数は `e2e/steps/shared/<名前>.ts` に置く | L161 | 段階 6 の縦断の後 |
| TA41 | E2E の同じシナリオのステップの間で引き継ぐ値は、Playwright のフィクスチャ `world` に置く。`e2e/steps/shared/world.ts` が playwright-bdd の `test` を `extend` して `world` を足し、`createBdd(test)` の `Given`・`When`・`Then` を export する。ステップの定義のファイルはこれを import し、`createBdd()` を呼ばない | L161 | 段階 6 の縦断の後 |
| TA44 | データの出所は、モックデータ（`mock`）と画面の中の保存（`storage`。Web Storage の `localStorage`）の 2 つで、起動で決める。`npm run dev` と単体試験はモックデータ、`npm run dev:storage`（Vite のモード `storage`）、ビルド、E2E、Electron（開発時の起動と実行ファイル）は画面の中の保存。環境変数 `VITE_DATA_SOURCE`（`mock`・`storage`）があればそれに従う。保存のキーは表示データの識別名、値は `JSON.stringify` した文字列で、形はモックデータのその識別名の値と同じ。読み書きの共通の部品は雛形に置かない。単体試験は試験ごとに `localStorage` を空にする | L160 | 段階 6 の縦断の後 |
| TA45 | E2E は BE を起動せず、画面を `npm run dev:storage`（http://localhost:5173、`strictPort`）で開いて、1 ワーカーでブラウザで行う。段階 3 の入力記録とステップの定義がそろうまでは実行せずに合格にし、そろった後は `gate-check --stage 3 --export-inputs .ccsdd/inputs` で入力記録の固定先を取り出して、MVP スライスで「含む」のストーリーの `.feature` だけを実行する（取り出せないか `.feature` が無ければ不合格）。前提のデータは、Given のステップが `seedStorage(context, <値>)`（`scripts/e2e-data.ts`）で Playwright の storageState として画面の中の保存に入れ、値は `mockState(<画面>, <状態>)` でモックデータから読む | L75、L91、L161 | 段階 6 の縦断の後 |

- TA35: `e2e/steps/**/*.ts` を playwright-bdd が読むため、`shared/` のファイルもステップの定義として読まれる。同じ文のステップを 2 か所で定義すると playwright-bdd が失敗にするため、2 つ以上のストーリーで使う文は `shared/` に 1 回だけ書く
- TA41: Playwright のフィクスチャはシナリオ（試験）ごとに作り直され、前のシナリオの値が残らない。採らなかった案: モジュールの変数に置く（同じワーカーで続けて動くシナリオの間で値が残る。E2E は 1 ワーカー、TA45）、ストーリーごとにフィクスチャを定義する（ストーリーをまたいで共有するステップ（TA35）と同じシナリオで使うと、互いに `extend` していない `test` が 2 つになり、playwright-bdd が試験の生成を失敗にする）。`world.ts` は雛形に置かない。値の型が製品ごとに違うため、6-4 が構成規約のとおりに作る
- TA44: ブラウザでのモックの評価、E2E、Electron で、同じ画面のコードが動く。保存できる量に上限があり、索引を使う検索ができないため、大きいデータを持つアプリはこの雛形では作れない。評価結果（3-8）に写すモックの起動（`npm run dev`）を、置き換えの後もモックデータで動かす（L160）。起動ごとに出所を固定するので、画面に切り替えの操作を置かず、モックの部品（状態の選択）が製品の画面に出ない。値の形をモックデータと同じにすると、E2E の前提のデータをモックデータの値のまま入れられる。読み書きは画面ごとに数行で書け、データの形は製品ごとに違うため、共通の部品を雛形に置かない。jsdom の `localStorage` は同じ試験のファイルの中で残るため、`src/test/setup.ts` で空にする（`src/test/` は配る settings の deny に覆われ、製品の実装ループが変えられない）
- TA45: アプリの製品は BE を持たない。アプリの段階 6 は入力を固定しないため、段階 6 の入力記録を読まない。Playwright はシナリオごとに新しいブラウザのコンテキストを作るため、画面の中の保存は空で始まり、データを空にする仕掛けが要らない。storageState で入れた値は、再読み込みの後も、操作で書いた値が残る。`addInitScript` は再読み込みのたびに前提のデータで上書きするため使わない。Playwright の `context.setStorageState` は前の値を消して入れ直すため、`seedStorage` が前の Given の値と合わせて入れ直す。画面の中の保存は origin ごとに分かれるため、ポートを固定し、`seedStorage` は `APP_URL`（`playwright.config.ts` の `baseURL` と同じ）の origin に入れる。値をモックデータから読むと、評価者が確かめた値と E2E の値が揃う（L161）。取り出した `.feature` には MVP の外のストーリーも入り、そのステップの定義が無いと bddgen が不合格にする（L75）

## 4. CI

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA12 | CI は workflow `ci` の job `core-lock`、`gate-check`、`stage-issues`、`code-check`、`e2e` と、workflow `pr-body` の job `pr-body`。actions は SHA で固定する | D12、T4 | — |
| TA13 | 既定のブランチ以外へマージした PR の、本文の closing keywords の Issue を、workflow `close-issues` が閉じる | L84 | 条件付き auto-merge（D12、v0.2） |
| TA19 | `core-lock` は `sync-core.sh --check --type app`、`gate-check` は template-spec と同じ段階の決め方（T6）、`stage-issues` は判定の PR でラベル `stage-<n>` の開いている Issue を数える。checkout は認証情報を残さず、入力記録の固定先は認証情報なしで取得する | T6、T12、L89 | 製品リポジトリを非公開にするとき |
| TA20 | 実装の PR の本文の検査は、本文の編集でも動く workflow `pr-body` で行う。段階は Issue のラベル `stage-<n>` から決め、Issue は GITHUB_TOKEN（`issues: read`）の `gh issue view` で読む | L85 | — |

- TA12: job 名は ruleset の必須チェックの名前になる（TA14）。`e2e` は、TA45 の条件に当たらなければブラウザを入れずに合格で終わる。Electron の実行ファイルのビルドは CI で行わない。actions は template-spec と同じ版
- TA13: GitHub は、既定のブランチ以外へのマージでは closing keywords で Issue を閉じない。closing keywords は GitHub と同じ語（close、fix、resolve の活用形）にする。既定のブランチ（main）へのマージは GitHub に任せる
- TA19: 組織のリポジトリは公開（D12）で、固定先は認証情報なしで取得できる。checkout の認証情報を `.git/config` に残すと、`npm ci` で動く依存のスクリプトから読めてしまう
- TA20: PR の本文は人と AI が PR の画面で直すことがあり、push をせずに検査し直す。base のブランチでは段階が決まらない（段階の判定の後に届いた Issue は main への PR。L84）。Issue のファイルは、gate-check が求める `gh issue view <番号> --json number,title,body` の出力

## 5. ruleset

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA14 | `main`: 削除と force push の禁止、PR 必須（承認 0 件）、必須チェック（`core-lock`、`gate-check`、`stage-issues`、`pr-body`、`code-check`、`e2e`）。`stage`: `stage-*` と `issue-*` の force push の禁止 | T7〜T10、L84 | 判定者が複数になったとき |

- TA14: template-spec の T7〜T10 と同じ形。実装ブランチ `issue-<n>` も force push を禁止する（L84）。ruleset の名前と定義のファイル名は template-spec と同じにし、適用の手順をそろえる
  - 必須チェックは PR で動く job のすべて。条件に当たらずに動かなかった job（skipped）は GitHub が合格として扱う（core の `docs/reference/process/gates.md` の「PR ごとの検査」）

## 6. ライセンスと製品リポジトリの作成

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA15 | 雛形の LICENSE は MIT（`Copyright (c) 2026 k3-ccsdd-ecosystem`）。製品リポジトリは LICENSE を置かず、作成時（3-1）に消す | D26、T11 | — |
| TA16 | 3-1 の仕上げは、リモートの main から作る作業ブランチ `init/<製品>-app` で行い、PR でマージする | D12、T13 | — |
| TA27 | 製品リポジトリの作成時（3-1）に、`core.lock` の `commit` が core の main と違えば、core の main を配り直す | T14 | core が版のタグを付けたとき |
| TA38 | README の「製品リポジトリの作り方」に、前提の確かめ方（`gh auth status`、確かめた版の Claude Code 2.1.195 と `claude --version`）と、作業ブランチのコミット・push・PR の作成・CI の確かめ方・マージのコマンドと期待する結果を書く | L199、L201、T15 | 起動の動きに依る core の変更のとき |
| TA46 | 製品の名前は、骨組みの `src/config.ts` の `appName` に書く（製品リポジトリの作成時に人が `<製品>-app` に書き換える）。Electron の設定が実行ファイルの名前（`packagerConfig.name`）に、main process が画面の中の保存の置き場（`userData` を `<appData>/<appName>` にする）に使う | TA42 | 製品の名前を変えたい製品が出たとき |

- TA15: テンプレートから作ると LICENSE もコピーされる。製品リポジトリは全権利保留とする（D26）
- TA16: main は PR 必須（TA14）。`stage-<n>` と `issue-<n>` は段階の作業ブランチと実装ブランチの名前のため使わない
- TA27: template-spec の T14 と同じ。配り直した版で CI が合格することは 3-1 の PR で確かめる
- TA38: template-spec の T15 と同じ。E2E のブラウザ（Chromium）は前提に置かず、手順の 7 で依存と一緒に入れる
- TA46: 名前を変えないと、どの製品の実行ファイルも同じ名前になり、Electron の保存の置き場（既定は `package.json` の名前）が製品の間で同じになる。`package.json` は雛形に合わせるファイルで、core への追従で雛形の版に置き換わり、配る settings の deny で製品の実装ループも変えられない。骨組みのファイルは追従で写さないため、製品の値が残る。名前を変えると、実行ファイルの名前と保存の置き場が変わり、前の名前の保存は読まれない

## 7. core の配布物

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA17 | 雛形の配布物は、core の main のコミットから `sync-core.sh --type app` で配る | T1、L90 | core が版のタグを付けたとき |
| TA18 | `.gitignore` のビルド出力は `/dist/`（ルートだけ）にし、Biome の対象から `.ccsdd` と `.claude` を外す | L22、L90 | — |

- TA17: template-spec の T1 と同じ。種類は `core.lock` の `type` に残り、2 回目からは省ける
- TA18: `dist/` は配布物の `.ccsdd/gate-checker/dist/` も git から外し、`sync-core --check` が index に無い配布物として不合格にする。配布物は手で変えないため、整形と lint の対象にしない。Electron の出力（`/.vite/`、`/out/`）も、ルートだけを外す

## 8. UI デザインの部品

| # | 決定 | 関連 | 見直し |
|---|---|---|---|
| TA28 | UI デザインの部品は `src/mock/design/` に置き、製品のデザイントークン、デザイン指示書、デザイン方針を Vite の `import.meta.glob` で読む。ファイルが無いときと読めない名前は、雛形の既定の値（`src/mock/design/default.dtcg.json`、`default.dark.dtcg.json`）で補う | L137、L141 | 段階 3 のデザインの選択の後 |
| TA29 | 部品の型ごとのスタイルは CSS のクラス（`part(<部品の型>)`）で当て、値は CSS のカスタムプロパティ `--design-<名前>`（`designVar(<名前>)`）で参照する。フォーカスは `:focus-visible` でフォーカスの枠の色の 2px の枠を部品の外側に出し、無効は補足の文字の色と破線の境界、入力の違反時は `aria-invalid` で注意の色の太い境界にする | L136、L137 | 段階 3 のデザインの選択の後 |
| TA30 | 見本は `src/mock/design/samples.html`（開発サーバの http://localhost:5173/src/mock/design/samples.html）。「見本の案」で採用したものと案 1〜n（デザイン方針の「案」の表にあるもの）を、「見本の配色」で明るい配色と暗い配色（ダークモードが要で、暗い配色のファイルがある案だけ）を切り替え、選んだ案と配色を URL に残す。製品の画面には採用したもの（無ければ雛形の既定）を当て、暗い配色は利用者の環境の配色（`prefers-color-scheme`）で選ぶ | L138、L140、L141 | 段階 3 のデザインの選択の後 |
| TA31 | 状態の初期の表示に戻す操作は、`MockStatePicker` の「初期の表示に戻す」（選んでいる状態を選び直す）。評価のための部品（状態の選択、初期の表示に戻す操作、見本の案と配色の切り替え）は、製品のトークンを使わないインラインの決まった見た目（`src/mock/fixed-style.ts`）にする | L141 | 段階 3 のモック評価の後 |
| TA37 | 動くモックの配色の切り替えは、`MockStatePicker` の中の「モックの配色」（明るい配色、暗い配色）。製品の画面が暗い配色を持つとき（TA30 の暗い配色。採用したトークンが無ければ、デザイン指示書が無いかダークモードが要のときの雛形の既定）だけ出し、選んだ配色を `:root` の `data-design-scheme` と URL の `scheme` に置く。画面の中の保存で動く起動では URL の `scheme` を読まず、利用者の環境の配色に従う | L170 | 段階 3 のモック評価の後 |
| TA32 | 製品の画面のコードのトークン以外の色・寸法・書体の値の検査は `scripts/check-design-values.ts` で行い、`npm run lint` に含める。対象は `src/` の雛形の部品・試験・型の宣言の外で、`0`、`100%`、単位の無い数、`fr`、時間、角度、`var(…)`、キーワードは書いてよい | L140、L143 | 誤検出か見逃しが製品で問題になったとき |
| TA39 | 画面仕様の「状態ごとの見え方」は、部品の状態（`checked` など）か、条件のときだけ要素の `style` に渡す指定（線の種類はキーワード、色・寸法・書体は `designVar`）で作り、画面の CSS ファイルを作らない。試験は、その条件で画面を表示し、部品の状態か要素の `style` の値を確かめる（試験名は `状態ごとの見え方: <要素>（<条件>）`）。値の検査（TA32）は `text-decoration` を色を取るプロパティに含める | L242 | 動く画面の見た目を機械で検査できるようになったとき |

- TA28: 見本は 3-7 の前に見るため、雛形が持つ（L141）。`src/mock/` は settings の Edit の deny（`Edit(src/mock/**)`）に覆われ、3-7 の AI が変えられない。見本の HTML も `src/mock/design/` に置き、deny に覆われない `index.html` と `src/main.tsx` を使わない。`import.meta.glob` は一致するファイルが無ければ空を返すため、雛形から作った直後でもビルドと起動が通る。既定の値も Format Module の JSON にして、製品のファイルと同じ読み方で読む。既定の値は core の配色の組の基準（L136）を満たす
- TA29: 製品の画面のコードは部品の型の名前（画面仕様の「見た目」の値）を渡すだけで、スタイルを書かない。カスタムプロパティにすると、見本の枠の中だけ別の案の値に差し替えられる。線と枠の太さ、文字の太さ、行の高さは全製品に共通の値として雛形が決め、製品ごとの違いはトークンの値だけにする（L137）。無効の見た目に不透明度を使わないのは、補足の文字の色で背景との比（L136）を保つため。違反時は色だけに頼らず、境界の太さと違反時の表示の文を組にする
- TA30: 見本の URL に案と配色を残すと、採用したトークンを書き換えた後の再読み込み（core の「デザインの選択」の 8）で、見ていた案と配色のまま確かめられる。案の表の外のファイル（案の数を減らした後に残ったもの）は、機械チェックと同じく選べない（L140）。ダークモードを要から不要に変えた後に残る暗い配色のファイルも、指示書の指定で使わない（L140）
- TA31: 同じ状態を選び直しても選択欄の変更が起きず、操作で変えた表示は戻らない（L141）。ボタンは選んでいる状態を選び直すだけで、画面と状態の選択は変えない。製品の CSS が要素に当てる指定に左右されないよう、インラインのスタイルにする
- TA32: core の settings は `npm run lint` の実行を許可し、`npm run check:design` は許可していない。lint に含めると、3-7 の AI が手元で検査でき、CI の `code-check` も同じ検査を行う。検査を弱める変更は AI が依頼しない（L143）。単位の無い数は寸法でない値（`flex`、`lineHeight` など）にも使うため、React の style で px になる寸法のプロパティの数だけを見つける
- TA39: 部品（`parts.css`、`parts.ts`）を変えずに、画面ごとの見え方を足せる。単体試験の環境（jsdom）は、import した CSS ファイルの規則を要素に当てない（2026-12-12 に、属性のセレクタで `text-decoration: line-through` を当てた要素の `getComputedStyle` が `none` を返すことを確かめた）ため、CSS ファイルで当てると試験は属性しか確かめられない。`style` の指定は要素の `style` のプロパティで読める。`text-decoration` は線の色を値に含められ（`line-through red`）、色を取るプロパティに含めないと色の名前を見逃す
- TA37: 評価者が OS やブラウザの設定を変えずに両方の配色を確かめられる（L170）。`data-design-scheme` の指定は `prefers-color-scheme` の指定より詳細度が高く、選んだ配色が利用者の環境の配色に勝つ。欄の名前と選択肢の語は、状態の選択（「モックの状態」）と見本（「見本の配色」）にそろえる。画面には `MockStatePicker` だけを置けばよく、画面ごとに書かない
