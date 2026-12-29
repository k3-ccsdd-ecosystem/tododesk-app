import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { BrowserContext } from "@playwright/test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { APP_URL, mockState, seedStorage } from "./e2e-data.ts";

type State = Awaited<ReturnType<BrowserContext["storageState"]>>;

/** storageState と setStorageState だけを持つ、試験用のブラウザのコンテキスト */
function fakeContext(initial: State) {
  let state = initial;
  return {
    get state() {
      return state;
    },
    storageState: async () => state,
    setStorageState: async (next: State) => {
      state = next;
    },
  } as Pick<BrowserContext, "storageState" | "setStorageState"> & { readonly state: State };
}

let dir: string;

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "e2e-data-"));
});

afterEach(() => {
  rmSync(dir, { recursive: true, force: true });
});

describe("mockState", () => {
  it("モックデータの状態の表示データの写しを返す", () => {
    mkdirSync(join(dir, "docs", "03-ui", "mock-data"), { recursive: true });
    const data = {
      screen: "SCR-1",
      sources: ["US-1-AC1"],
      states: { "3 件ある": { todos: [{ todoTitle: "牛乳を買う" }] } },
    };
    writeFileSync(join(dir, "docs", "03-ui", "mock-data", "SCR-1.json"), JSON.stringify(data));
    const values = mockState("SCR-1", "3 件ある", dir);
    expect(values).toEqual({ todos: [{ todoTitle: "牛乳を買う" }] });
    (values.todos as unknown[]).push({ todoTitle: "x" });
    expect(mockState("SCR-1", "3 件ある", dir)).toEqual({ todos: [{ todoTitle: "牛乳を買う" }] });
    expect(() => mockState("SCR-1", "空", dir)).toThrow("SCR-1 のモックデータに状態「空」が無い");
  });
});

describe("seedStorage", () => {
  it("E2E で開く画面の origin の localStorage に、識別名をキー、JSON の文字列を値にして入れる", async () => {
    const context = fakeContext({ cookies: [], origins: [] });
    await seedStorage(context, { todos: [{ todoTitle: "牛乳を買う" }] });
    expect(context.state).toEqual({
      cookies: [],
      origins: [
        {
          origin: APP_URL,
          localStorage: [{ name: "todos", value: '[{"todoTitle":"牛乳を買う"}]' }],
        },
      ],
    });
  });

  it("前の Given が入れた値と、ほかの origin と cookie を残し、同じキーは上書きする", async () => {
    const cookie = {
      name: "c",
      value: "1",
      domain: "localhost",
      path: "/",
      expires: -1,
      httpOnly: false,
      secure: false,
      sameSite: "Lax" as const,
    };
    const other = { origin: "http://localhost:9999", localStorage: [{ name: "x", value: "1" }] };
    const context = fakeContext({ cookies: [cookie], origins: [other] });
    await seedStorage(context, { todos: [], filter: "all" });
    await seedStorage(context, { todos: [{ todoTitle: "本を返す" }] });
    expect(context.state.cookies).toEqual([cookie]);
    expect(context.state.origins).toEqual([
      other,
      {
        origin: APP_URL,
        localStorage: [
          { name: "todos", value: '[{"todoTitle":"本を返す"}]' },
          { name: "filter", value: '"all"' },
        ],
      },
    ]);
  });
});
