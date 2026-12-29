# 構成規約（app）

このアプリのリポジトリ（デスクトップアプリ）のコードの書き方。段階 3 のモックと段階 6 の画面の中の保存への置き換えの実装ループ、段階 6 の E2E のステップの定義は、この規約に従う。段階 3 のデザイン方針（3-3）と評価結果（3-8）は、この規約の「モック（段階 3）」の事項を写す。

## 1. 技術

| 用途 | ライブラリ |
|---|---|
| 画面 | React 19、TypeScript 5.9 |
| ビルドと開発サーバ | Vite 8 |
| 単体試験 | Vitest 4、Testing Library（`@testing-library/react`、`@testing-library/user-event`）、jsdom |
| lint と整形 | Biome |
| E2E | Playwright（Chromium）、playwright-bdd |
| デスクトップアプリ | Electron 45、Electron Forge 8（Vite のプラグイン。インストーラは作らない） |

- 使うライブラリは上の表のものだけにする。足すときは雛形（template-app）へ Issue を出す
- 画面のコードは、ブラウザで動く機能だけを使う（Node.js と Electron の機能を使わない）。データは画面の中の保存（Web Storage の `localStorage`）に置く（「画面の中の保存（段階 6）」）

## 2. ディレクトリ

| パス | 置くもの |
|---|---|
| `src/main.tsx` | 画面のエントリ |
| `src/App.tsx` | 画面の切り替え |
| `src/screens/SCR-<n>.tsx` | 画面（画面仕様 1 つに 1 ファイル） |
| `src/components/<コンポーネント名>.tsx` | コンポーネント一覧のコンポーネント |
| `src/mock/` | モックデータの状態の選択と初期の表示に戻す操作、動くモックのカラーモードの切り替え（`useMockState`、`MockStatePicker`）、モックと画面の中の保存の切り替え（`data-source.ts`） |
| `src/mock/design/` | UI デザインの部品（デザイントークンの読み込み、部品の型ごとのスタイル `parts.ts`・`parts.css`、カラーモードの切り替え `scheme.ts`、見本 `samples.html`、雛形の既定の値 `default.dtcg.json`・`default.dark.dtcg.json`） |
| `src/config.ts`、`src/env.d.ts` | 製品の名前（`appName`）と設定値、設定値の型 |
| `scripts/electron/` | Electron の設定、main process、preload（雛形が持つ。画面のコードを置かない） |
| `e2e/steps/US-<n>.ts` | E2E のステップの定義（ストーリー 1 つに 1 ファイル） |
| `e2e/steps/shared/<名前>.ts` | E2E の、ストーリーをまたいで共有するステップの定義と関数（前提のデータを入れる関数など）と、ステップの間で引き継ぐ値のフィクスチャ（`world.ts`） |

- 成果物は `docs/`（段階 3 は `docs/03-ui/`、段階 6 は `docs/06-integration/`、段階 7 は `docs/07-nfr/`、段階 12 は `docs/12-release/`）、判定記録は `gates/` に置かれる。コードは上の表の場所に置く
- `src/mock/design/` は、デザイントークン（`docs/03-ui/design.dtcg.json`、`docs/03-ui/design-options/option-<n>.dtcg.json` と、それぞれの `.dark.dtcg.json`）、デザイン指示書、デザイン方針を読む。ファイルが無いときと読めない名前は、雛形の既定の値で表示する

## 3. 書き方

- コンポーネントは関数で書き、名前付きで export する。コンポーネントの名前とファイル名は、コンポーネント一覧の名前（PascalCase）にする
- 画面仕様の表示データの識別名は、英語の lowerCamelCase（例: `todoTitle`）で画面の中で一意にする。モックデータの JSON のキーとコードの変数・props に同じ名前を使う
- 相対パスの import に拡張子（`.ts`、`.tsx`）を付ける
- 型の除去で消せる構文だけを使う（enum と namespace の代わりに、ユニオン型とオブジェクト）
- 画面の切り替えは `src/App.tsx` の状態（`useState`）で行う
- 操作と入力は、役割の分かる要素（`button`、`label` を付けた `input` など）で作る

### 見た目

- 要素に、画面仕様の「要素」の「見た目」の部品の型のクラスを、`part` で当てる。部品の型の名前は画面仕様の値のまま渡す（見出し、本文、主な操作、ほかの操作、注意を要する操作、文字の入力、選ぶ入力、一覧の行、違反時の表示）:

  ```tsx
  import { designVar, part } from "../mock/design/parts.ts";

  <h1 className={part("見出し")}>今日のやること</h1>
  <button type="button" className={part("主な操作")}>追加する</button>
  <ul style={{ margin: 0, padding: 0 }}>
    <li className={part("一覧の行")}>{todo.todoTitle}</li>
  </ul>
  ```

- 部品の型のスタイル（使うトークンと、フォーカス・無効・違反時の見た目）は雛形の部品（`src/mock/design/parts.css`）にあり、画面で上書きしない。フォーカスの枠は `:focus-visible` で出る
- 入力の違反時は、入力の要素に `aria-invalid="true"` と `aria-describedby`（違反時の表示の要素の `id`）を付け、違反時の表示の要素に `part("違反時の表示")` を当てる
- 画面仕様の「状態ごとの見え方」の行は、その条件のときだけ、要素に見え方を作る指定を当てる。部品の型のクラス（`part`）はそのまま当て、雛形の部品（`parts.css`、`parts.ts`）を変えない
  - 部品の状態で表せる見え方は、その状態で作る（例: 「チェックが入る」は `<input type="checkbox" checked={todo.done} />`）
  - それ以外は、要素の `style` に、条件のときだけ指定を渡す。線の種類などはキーワードで書き、色・寸法・書体はトークンの名前を `designVar` で参照する:

    ```tsx
    <span className={part("本文")} style={todo.done ? { textDecoration: "line-through" } : undefined}>
      {todo.todoTitle}
    </span>
    ```

  - `textDecoration` には線の種類（`line-through`、`underline` など）だけを書き、色を書かない
  - 画面の CSS ファイルを作らない。単体試験の環境（jsdom）は CSS ファイルの規則を要素に当てないため、試験で見え方の指定を確かめられない（「試験」）
- レイアウトの余白・幅・色・書体は、デザイントークンの名前を `designVar` で参照する（例: `style={{ display: "flex", gap: designVar("space.md") }}`）。名前は `space.xs`〜`space.xl`、`color.<名前>`、`font.family`、`font.size.body`、`font.size.heading`、`radius`（`src/mock/design/names.ts`）
- 値は採用したデザイントークン（`docs/03-ui/design.dtcg.json`。無ければ雛形の既定）から入る。デザイン指示書のダークモードが要で、採用したダークモードのファイルがあれば、製品の画面は利用者の環境（OS やブラウザ）のカラーモード（`prefers-color-scheme`）に従い、暗いときにダークモードになる。動くモックの「モックのカラーモード」（「モック（段階 3）」）は評価のための部品で、画面の中の保存で動く起動では出ず、URL の `scheme` も読まない
- コードに、トークン以外の色・寸法・書体の値を書かない。`npm run lint` が検査する（`npm run check:design` で単独でも動く）
  - 対象: `src/` の `.ts`、`.tsx`、`.js`、`.jsx`、`.css`。雛形の部品（`src/mock/`）、単体試験の準備（`src/test/`）、型の宣言（`*.d.ts`）、単体試験（`*.test.*`）を除く
  - 見つける値: 16 進数の色（`#fff` など）、色の関数（`rgb(`、`hsl(`、`oklch(`、`color(` など）、色を取るプロパティ（線の指定の `text-decoration` を含む）の色の名前（`color: "red"`、`textDecoration: "line-through red"` など）、単位の付いた寸法（`8px`、`1rem`、`50%` など）、style の寸法のプロパティの数（`marginTop: 8` など。React は px にする）、書体の指定（`fontFamily: "…"`、CSS の `font-family` と `font`）
  - 書いてよい値: `0`（単位の有無を問わない）、`100%`、単位の無い数（`flex`、`lineHeight`、`zIndex`、`opacity` など）、`fr`、時間（`ms`、`s`）、角度（`deg`）、`var(…)` と `designVar`、キーワード（`auto`、`none`、`inherit`、`transparent`、`currentColor` など）
  - コメントの中の値は検査しない。文字列の中の `#123` のような 3・4・6・8 桁の 16 進数は、色でなくても見つける（画面の文はモックデータに書く）

### モック（段階 3）

- 画面は `docs/03-ui/mock-data/SCR-<n>.json` を import して（`src/screens/` からは `../../docs/03-ui/mock-data/SCR-<n>.json`）`useMockState` に渡し、`values` の表示データを表示する。行の並び（画面仕様の識別名が `<行の並びの識別名>[].<項目の識別名>`）は、`values` の行の並びの識別名の配列を 1 行ずつ表示する
- 画面に `MockStatePicker`（`names`、`value`、`onChange` に `useMockState` の `names`、`state`、`setState`）を置き、評価者が `states` の状態を選び、初期の表示に戻せるようにする
- 選んだ状態の値を表示の初期値にし、受け入れ条件の操作（追加・完了・削除など）は値を画面の中で変える。状態の選択とモックデータは変えない
  - `useMockState` の `values` は、選んだ状態の表示データの写し。操作は `setValues` に新しい値を渡して変える（例: 追加は、行の並びに 1 行を足した配列を渡す）
  - 操作で `setState` を呼ばない。評価者が状態を選ぶと、`values` はその状態の表示データに戻る
- `src/mock/` は雛形の部品で、画面の実装では変えない（「雛形と core が持つファイル」）。型や関数が画面のモックデータに合わないときは、変えずに報告する
- モックの評価に使う事項（小項目 3-8 が、評価結果の「評価の方法」にそのまま写す）
  - 依存の導入: `npm ci`
  - モックの起動: `npm run dev`
  - 開く URL: http://localhost:5173
  - モックの状態の選び方: 画面の「モックの状態」の欄で選ぶ。状態の初期の表示に戻すときは、欄の横の「初期の表示に戻す」を押す（同じ状態を選び直しても、操作で変えた表示は戻らない。「初期の表示に戻す」は、選んでいる状態の表示データに戻し、画面は移らない）
  - カラーモードを切り替える欄の名前: 画面の「モックの状態」の横の「モックのカラーモード」（ライトモード、ダークモード。製品の画面がダークモードを持つとき（デザイン指示書のダークモードが要で、採用したダークモードのファイルがあるとき）だけ出る。選ぶ前は利用者の環境のカラーモード。選んだカラーモードは URL の `scheme` に残り、再読み込みしても変わらない）
- `MockStatePicker` は「モックのカラーモード」を中に持つ。画面には `MockStatePicker` だけを置く
- デザインの選択に使う事項（小項目 3-3 が、デザイン方針の「案の見方と選び方」にそのまま写す。依存の導入と見本の起動のコマンドは、上のモックの評価に使う事項と同じ）
  - 見本の起動: `npm run dev`
  - 見本を開く URL: http://localhost:5173/src/mock/design/samples.html
  - 案を切り替える欄の名前: 見本の上の「見本の案」（採用したもの、案 1〜n。ファイルがある案だけを選べる。デザイントークンのファイルが無ければ「雛形の既定」だけ）
  - カラーモードを切り替える欄の名前: 見本の上の「見本のカラーモード」（ライトモード、ダークモード。デザイン指示書のダークモードが要で、ダークモードのファイルがある案を選んだときだけ出る）
- 「モックの状態」の欄、「初期の表示に戻す」、「モックのカラーモード」、「見本の案」と「見本のカラーモード」は、製品のデザイントークンを使わない決まった見た目（黒の破線の枠と灰色の背景）で、製品の画面と見分けられる

### 画面の中の保存（段階 6）

段階 6 で、モックデータで動く画面を、画面の中の保存（Web Storage の `localStorage`）で動くように置き換える。BE と API は無い。ブラウザ（モックの評価と E2E）と Electron で、同じコードが動く。

- キー: 保存する表示データの識別名（行の並びは、行の並びの識別名）。2 つ以上の画面が同じデータを表示するときは、同じキーを読み書きする
- 値: `JSON.stringify` した文字列。形は、モックデータの、その識別名の値と同じにする（E2E が前提のデータを、モックデータの値のまま入れる。「E2E のステップの定義と前提のデータ」）
- 読む: 画面を開くときに `localStorage.getItem` で読み、`JSON.parse` する。キーが無い（`null`）ときは空の値（行の並びは `[]`、文字は `""`）にする
- 書く: 受け入れ条件の操作で値を変えたら、その操作の中で `localStorage.setItem` で書く。再読み込みと再起動の後は、書いた値で表示する
- 読み書きのコードは、画面か `src/` の下の製品のファイルに書き、雛形の部品（`src/mock/`）に置かない

#### モックと画面の中の保存の切り替え

置き換えの後も、モックデータで画面を動かせるようにする（段階 3 をやり直すときのモックの評価に使う）。

- データの出所は起動で決まる。コードは `isMock()`（`src/mock/data-source.ts`）で分ける

  | 起動 | データの出所 |
  |---|---|
  | `npm run dev`（モックの評価に使う事項の「モックの起動」） | モックデータ |
  | `npm test`（単体試験） | モックデータ |
  | `npm run dev:storage` | 画面の中の保存 |
  | `npm run build`、`npm run e2e` | 画面の中の保存 |
  | `npm start`、`npm run package`（Electron） | 画面の中の保存 |

- 置き換えた画面からも、モックデータの import、`useMockState`、`MockStatePicker` を消さない。画面を、表示データを受け取って描く部分と、表示データを用意する部分（モックデータの部分と画面の中の保存の部分）に分け、画面の関数は `isMock()` でどちらかを返す:

  ```tsx
  import { useState } from "react";
  import mockData from "../../docs/03-ui/mock-data/SCR-1.json";
  import { isMock } from "../mock/data-source.ts";
  import { MockStatePicker } from "../mock/MockStatePicker.tsx";
  import { useMockState } from "../mock/useMockState.ts";

  type Todo = { todoTitle: string };

  export function SCR1() {
    return isMock() ? <SCR1Mock /> : <SCR1Storage />;
  }

  function SCR1Mock() {
    const { names, state, setState, values, setValues } = useMockState(mockData);
    return (
      <>
        <MockStatePicker names={names} value={state} onChange={setState} />
        <SCR1View todos={values.todos} onAdd={(todo) => setValues({ ...values, todos: [...values.todos, todo] })} />
      </>
    );
  }

  function SCR1Storage() {
    const [todos, setTodos] = useState<Todo[]>(() => {
      const text = localStorage.getItem("todos");
      return text === null ? [] : (JSON.parse(text) as Todo[]);
    });
    const add = (todo: Todo) => {
      const next = [...todos, todo];
      localStorage.setItem("todos", JSON.stringify(next));
      setTodos(next);
    };
    return <SCR1View todos={todos} onAdd={add} />; // 読み書きの失敗は「保存の失敗」
  }
  ```

- 受け入れ条件の操作は、モックデータの部分では段階 3 のとおり値を画面の中で変え、画面の中の保存の部分では値を変えて保存に書く
- 画面の中の保存の部分の単体試験は、試験の初めに `vi.stubEnv("VITE_DATA_SOURCE", "storage")` を呼ぶ（試験ごとに元に戻る）。前提の値は、描画の前に `localStorage.setItem` で入れる。モックデータの部分の試験は段階 3 のまま残す

#### 保存の失敗

画面仕様の「通信のエラー」の行ごとに、画面の中の保存の読み書きが失敗したときの表示を出す。契機が「画面を開く」の行は読むとき、操作の要素の行はその操作で書くときの失敗に当てる。

- 失敗は、`localStorage` の読み書きの例外（保存できる量を超えたときなど）と、読んだ値を `JSON.parse` できないとき。例外を画面の外へ投げない:

  ```tsx
  try {
    localStorage.setItem("todos", JSON.stringify(next));
  } catch {
    setAddError("追加できませんでした");
    return;
  }
  ```

- 表示が core の既定（出所が「core の既定」）なら、「<操作>できませんでした」（操作は画面仕様の行の語）の文を、`role="alert"` と `part("違反時の表示")` を当てた要素で、契機の要素の近く（表示データを読むときは表示データを置く領域）に出す。出所が受け入れ条件かストーリーなら、その表示を出す
- 成功したら、その契機の失敗の表示を消す
- 単体試験では、失敗を次の形で起こす
  - 読むときの失敗: 描画の前に、`JSON.parse` できない値を入れる（例: `localStorage.setItem("todos", "{")`）
  - 書くときの失敗: 前提の値を入れた後、操作の前に、`vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("保存できない"); })` を呼ぶ（試験ごとに元に戻る）

## 4. 試験

- 単体試験は、対象と同じディレクトリに `<対象のファイル名>.test.tsx` で置く
- 受け入れ条件ごとに `it` を 1 つ書き、試験名を `US-<n>-AC<m>: <受け入れ条件の題>` にする
- 画面仕様の「状態ごとの見え方」の行ごとに `it` を 1 つ書き、試験名を `状態ごとの見え方: <要素>（<条件>）`（要素と条件は画面仕様の語のまま）にする。その条件の表示データで画面を表示し（「モックの状態」を選ぶか、画面の操作で）、要素が見え方を作る状態（部品の状態か `style` の値）を持つことを確かめる:

  ```tsx
  it("状態ごとの見え方: ToDo 一覧（ToDo が完了）", async () => {
    render(<SCR1 />);
    await userEvent.selectOptions(screen.getByLabelText("モックの状態"), "完了した ToDo がある");
    expect(screen.getByText("牛乳を買う").style.textDecoration).toBe("line-through");
    expect((screen.getByRole("checkbox", { name: "牛乳を買う" }) as HTMLInputElement).checked).toBe(true);
  });
  ```

  - `style` の値は要素の `style` のプロパティで読む。トークンを当てた値は `designVar` の値と比べる（例: `expect(el.style.color).toBe(designVar("color.text-subtle"))`）
  - 描画の結果（線が見えること）と `getComputedStyle` は確かめない（jsdom は描画せず、CSS ファイルの規則を当てない）
- 画面は Testing Library の `render` で描画し、`getByRole`・`getByLabelText` で探し、`@testing-library/user-event` で操作する
- 試験の中の画面の中の保存は、単体試験の環境（jsdom）の `localStorage` をそのまま使い、置き換えない（書くときの失敗の試験だけ、「保存の失敗」の形で `setItem` を差し替える）。試験ごとに空になる（`src/test/setup.ts`）
- E2E のステップの定義は、playwright-bdd の `Given`・`When`・`Then`（取り方は「E2E のステップの定義と前提のデータ」）に、`.feature` の文をそのまま書く。`npm run e2e` は、MVP スライスで「含む」のストーリーの `.feature` を取り出し先（`.ccsdd/inputs/03/`）から読む

### E2E のステップの定義と前提のデータ

- 置き場: ストーリーのステップは `e2e/steps/US-<n>.ts`。2 つ以上のストーリーで使うステップの定義と関数は `e2e/steps/shared/<名前>.ts`（例: `e2e/steps/shared/todos.ts`）に置き、`US-<n>.ts` から import する。同じ文のステップを 2 か所で定義しない（playwright-bdd が失敗にする）
- ステップの間で引き継ぐ値: 同じシナリオの Given・When・Then の間で引き継ぐ値（Given で入れたデータ、When で操作した対象、操作の前の件数など）は、Playwright のフィクスチャ `world` に置く。`world` は `e2e/steps/shared/world.ts` の 1 つのファイルで定義し、このファイルが playwright-bdd の `test` を `extend` して `world` を足し、`createBdd(test)` の `Given`・`When`・`Then` を export する。雛形にこのファイルは無く、値の型は製品ごとに決める:

  ```ts
  import { test as base, createBdd } from "playwright-bdd";

  /** シナリオ内でステップ間に引き継ぐ値 */
  export type World = {
    /** Given で画面の中の保存に入れたやることの名前 */
    seededTitles: string[];
    /** 操作の前のやることの件数 */
    beforeCount: number;
  };

  export const test = base.extend<{ world: World }>({
    // biome-ignore lint/correctness/noEmptyPattern: Playwright のフィクスチャは第 1 引数の分割代入を要する
    world: async ({}, use) => {
      await use({ seededTitles: [], beforeCount: 0 });
    },
  });

  export const { Given, When, Then } = createBdd(test);
  ```

- ステップの定義のファイル（`e2e/steps/US-<n>.ts` と、`world.ts` のほかの `e2e/steps/shared/<名前>.ts`）は、`Given`・`When`・`Then` を `e2e/steps/shared/world.ts` から import し、`createBdd()` を呼ばない。`world` はシナリオごとに作り直されるので、値をモジュールの変数に置かない
- E2E の画面は `npm run dev:storage`（画面の中の保存で動く起動）で開き、ブラウザ（Chromium）で試験する。BE は無い。画面の中の保存は、シナリオごとに空で始まる（Playwright がシナリオごとにブラウザのコンテキストを作り直す）
- 前提のデータ（Given が表す状態のデータ）は、Given のステップで、`seedStorage(context, <値>)`（`scripts/e2e-data.ts`）で画面の中の保存に入れる（Playwright の storageState。E2E で開く画面の origin `APP_URL` の `localStorage` に入る）。画面を開く（`page.goto`）ステップより前に入れる。値と件数は、画面仕様の「状態」でその受け入れ条件を出所に持つ状態の、モックデータの値を `mockState("<画面>", "<状態>")`（`scripts/e2e-data.ts`）で読んで、そのまま渡す。キーと値の形は「画面の中の保存（段階 6）」の決まりのとおり:

  ```ts
  import { mockState, seedStorage } from "../../scripts/e2e-data.ts";
  import { Given } from "./shared/world.ts";

  Given("やることが 3 件ある", async ({ context, world }) => {
    const { todos } = mockState("SCR-1", "3 件ある") as { todos: { todoTitle: string }[] };
    await seedStorage(context, { todos });
    world.seededTitles = todos.map((todo) => todo.todoTitle);
  });
  ```

- 同じシナリオで `seedStorage` を 2 回以上呼ぶと、前に入れた値を残し、同じキーは後の値で上書きする
- 前提のデータは `seedStorage` だけで入れる。`addInitScript` で入れない（再読み込みのたびに前提のデータに戻り、操作で書いた値が消える）。モックデータの値のうち、画面の中の保存に置かない識別名の値は入れない

## 5. コマンド

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバ。画面はモックデータで動く（http://localhost:5173。見本は http://localhost:5173/src/mock/design/samples.html） |
| `npm run dev:storage` | 開発サーバ。画面は画面の中の保存で動く（http://localhost:5173） |
| `npm run lint` | lint と整形の検査（Biome）と、トークン以外の色・寸法・書体の値の検査（`npm run check:design`） |
| `npm run check:design` | トークン以外の色・寸法・書体の値の検査（「見た目」） |
| `npm run format` | 整形と lint の自動修正 |
| `npm run typecheck` | 型検査 |
| `npm test` | 単体試験（試験名ごとの結果と開始時刻を出す） |
| `npm run build` | 画面のビルド（`dist/`） |
| `npm run e2e` | 段階 3 の入力記録の固定先を取り出し、画面を `npm run dev:storage` で開いて E2E を実行する（段階 3 の入力記録とステップの定義があるとき。BE は起動しない）。開始の日時（`E2E の開始:`）と試験ごとの結果を出す |
| `npm start` | Electron のアプリを開発時の形で起動する（画面は http://localhost:5173 の開発サーバから読む） |
| `npm run package` | Electron のアプリの実行ファイルを作る（`out/<製品の名前>-<OS>-<CPU>/`。インストーラは作らない） |

- コードを変えたら、lint、typecheck、test、build を合格させてからコミットする
- 段階 12 のビルド（`npm run package`）と、作った実行ファイルの起動の確かめは、所有者が行う（`.ccsdd/docs/how-to/stages/stage-12.md` の「ビルドと起動の確かめ」）

## 6. ローカルでの起動

画面の開発サーバは、ポート 5173 で動く。ポートが使われていれば、起動を失敗にする（別の版の画面で試験しない）。

| 起動 | 画面を開くもの | URL |
|---|---|---|
| `npm run dev`、`npm run dev:storage` | ブラウザ | http://localhost:5173 |
| `npm run e2e` | Playwright の Chromium | http://localhost:5173 |
| `npm start` | Electron の窓 | http://localhost:5173 |
| `npm run package` で作った実行ファイル | Electron の窓 | 実行ファイルの中の画面（`file://`） |

- `npm run dev`・`npm run dev:storage`・`npm run e2e`・`npm start` は同じポートを使うため、同時に動かさない。E2E の前に、ポート 5173 で何も動いていないことを確かめる
- 画面の中の保存は、画面を開く元（URL の origin）ごとと、ブラウザか Electron かで分かれ、互いのデータは見えない

## 7. 雛形と core が持つファイル

依存とビルド・試験・lint の設定、E2E と Electron のコマンドは雛形が持ち、AI 設定と工程の資材は core が配る。変更は雛形（template-app）か core へ Issue で依頼する。

- 雛形のリポジトリ: https://github.com/k3-ccsdd-ecosystem/template-app
- 雛形: `CLAUDE.md`、`package.json`、`package-lock.json`、`tsconfig.json`、`biome.json`、`vite.config.ts`、`playwright.config.ts`、`scripts/`（Electron の `scripts/electron/` を含む）、`src/mock/`、`src/test/`、`.gitignore`、`.gitattributes`、`.github/`
- 雛形が骨組みを作り、実装ループが足すか直す: `index.html`、`src/App.tsx`、`src/App.test.tsx`、`src/main.tsx`、`src/config.ts`、`src/env.d.ts`（core への追従の PR では写さない。取り込みは、Issue を再び開いた実装ループが行う）
  - `src/config.ts` の製品の名前（`appName`）は、製品リポジトリを作るときに人が書く。実装ループは変えない（変えると、実行ファイルの名前と、Electron の画面の中の保存の置き場が変わる）
- core の配布物: `.claude/`、`.ccsdd/`（`runs/` と `inputs/` を除く）、`core.lock`
- 取り出した入力: `.ccsdd/inputs/`
