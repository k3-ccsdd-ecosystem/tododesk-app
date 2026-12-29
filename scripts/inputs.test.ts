import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { e2eInputs, e2eSkipReason, exported, mvpStories, readPin, readTable } from "./inputs.ts";

const SPEC = "a".repeat(40);

let root: string;

function put(path: string, content = "") {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
}

/** 入力記録（core の templates/common/inputs.md の形） */
function inputs(rows: string[][]): string {
  return [
    "# 入力記録: 段階 3 UI 設計・モック",
    "",
    "## 固定する参照先",
    "",
    "| 入力 | リポジトリ | パス | コミット | 判定記録 | 参照する ID |",
    "|---|---|---|---|---|---|",
    ...rows.map((cells) => `| ${cells.join(" | ")} |`),
    "",
    "## 更新履歴",
    "",
    "| 日付 | 入力 | 旧コミット | 新コミット | 理由（Issue） |",
    "|---|---|---|---|---|",
    "| 2026-11-30 | 2-2 ストーリー群 | — | x | 初回 |",
  ].join("\n");
}

const MVP = [
  "## スライス",
  "",
  "| ストーリー | 優先度 | MVP | 価値仮説 | 関係する制約 | 理由 |",
  "|---|---|---|---|---|---|",
  "| US-1 | Must | 含む | 仮説 1 | なし | 中心 |",
  "| US-2 | Could | 含まない | 仮説 1 | なし | 後で |",
  "",
  "## MVP の狙い",
].join("\n");

/** 段階 3 の入力記録と、取り出した入力 */
function stage3(options: { extracted: boolean }) {
  put(
    "docs/03-ui/inputs.md",
    inputs([
      ["2-2 ストーリー群", "k3/todo-spec", "`docs/02-ux/stories/`", SPEC, "GATE-2", "US-1"],
      ["2-4 MVP スライス", "k3/todo-spec", "`docs/02-ux/mvp.md`", SPEC, "GATE-2", "なし"],
    ]),
  );
  put("e2e/steps/US-1.ts");
  if (options.extracted) {
    put(".ccsdd/inputs/03/todo-spec/docs/02-ux/mvp.md", MVP);
    put(".ccsdd/inputs/03/todo-spec/docs/02-ux/stories/US-1.feature");
    put(".ccsdd/inputs/03/todo-spec/docs/02-ux/stories/US-2.feature");
  }
}

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "app-inputs-"));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe("入力記録の読み取り", () => {
  it("節の最初の表を、区切りの行を除き、セルの ` を外して読む", () => {
    expect(readTable("## 表\n\n| a | b |\n|---|---|\n| `x` | y |\n\n## 次\n| c |", "表")).toEqual([
      ["a", "b"],
      ["x", "y"],
    ]);
  });

  it("小項目 ID の行のリポジトリ・パス・コミットを読む", () => {
    stage3({ extracted: false });
    expect(readPin(root, "docs/03-ui/inputs.md", "2-4")).toEqual({
      ok: true,
      value: {
        input: "2-4 MVP スライス",
        repo: "k3/todo-spec",
        path: "docs/02-ux/mvp.md",
        commit: SPEC,
      },
    });
    expect(readPin(root, "docs/03-ui/inputs.md", "2-3").ok).toBe(false);
    expect(readPin(root, "docs/06-integration/inputs.md", "2-2").ok).toBe(false);
  });

  it("取り出し先は .ccsdd/inputs/<段階>/<リポジトリ名>/<パス>", () => {
    const pin = { input: "", repo: "k3/todo-spec", path: ".", commit: SPEC };
    expect(exported("03", pin)).toBe(".ccsdd/inputs/03/todo-spec");
    expect(exported("03", { ...pin, path: "docs/02-ux/stories/" })).toBe(
      ".ccsdd/inputs/03/todo-spec/docs/02-ux/stories",
    );
  });

  it("MVP スライスで「含む」のストーリーだけを返す", () => {
    expect(mvpStories(MVP)).toEqual(["US-1"]);
  });
});

describe("E2E の入力", () => {
  it("段階 3 の入力記録が無ければ始めない", () => {
    put("e2e/steps/US-1.ts");
    expect(e2eSkipReason(root)).toContain("E2E を実行しない");
  });

  it("ステップの定義が無ければ始めない", () => {
    put("docs/03-ui/inputs.md");
    put("e2e/steps/.gitkeep");
    expect(e2eSkipReason(root)).toContain("E2E を実行しない");
  });

  it("段階 3 の入力記録とステップの定義がそろえば、段階 6 の入力記録が無くても始める", () => {
    stage3({ extracted: false });
    expect(e2eSkipReason(root)).toBeUndefined();
  });

  it("取り出していなければ誤り", () => {
    stage3({ extracted: false });
    expect(e2eInputs(root)).toMatchObject({ ok: false });
  });

  it("MVP のストーリーの .feature を返す", () => {
    stage3({ extracted: true });
    expect(e2eInputs(root)).toEqual({
      ok: true,
      value: { features: [".ccsdd/inputs/03/todo-spec/docs/02-ux/stories/US-1.feature"] },
    });
  });

  it("MVP のストーリーの .feature が無ければ誤り", () => {
    stage3({ extracted: true });
    rmSync(join(root, ".ccsdd/inputs/03/todo-spec/docs/02-ux/stories/US-1.feature"));
    expect(e2eInputs(root)).toEqual({
      ok: false,
      message:
        "MVP のストーリーの .feature が無い: .ccsdd/inputs/03/todo-spec/docs/02-ux/stories/US-1.feature",
    });
  });
});
