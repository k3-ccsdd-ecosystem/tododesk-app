import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { dataSource, isMock } from "./data-source.ts";
import { restoreScheme } from "./design/scheme.ts";
import { SCHEME_ATTRIBUTE } from "./design/vars.ts";
import { SchemePicker } from "./MockStatePicker.tsx";

describe("dataSource: モックと画面の中の保存の切り替え", () => {
  it("単体試験（mode test）はモックデータ", () => {
    expect(dataSource()).toBe("mock");
    expect(isMock()).toBe(true);
  });

  it("VITE_DATA_SOURCE があれば、それに従う", () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    expect(dataSource()).toBe("storage");
    expect(isMock()).toBe(false);
    vi.stubEnv("VITE_DATA_SOURCE", "mock");
    expect(dataSource()).toBe("mock");
  });

  it("無ければモードで決める（development はモック、storage と production は画面の中の保存）", () => {
    vi.stubEnv("MODE", "development");
    expect(dataSource()).toBe("mock");
    vi.stubEnv("MODE", "storage");
    expect(dataSource()).toBe("storage");
    vi.stubEnv("MODE", "production");
    expect(dataSource()).toBe("storage");
  });
});

describe("単体試験の画面の中の保存", () => {
  it("試験の中で書いた値は、次の試験に残らない（1/2: 書く）", () => {
    localStorage.setItem("todos", "[]");
    expect(localStorage.getItem("todos")).toBe("[]");
  });

  it("試験の中で書いた値は、次の試験に残らない（2/2: 空で始まる）", () => {
    expect(localStorage.length).toBe(0);
  });
});

describe("SchemePicker: 動くモックのカラーモード", () => {
  afterEach(() => {
    document.documentElement.removeAttribute(SCHEME_ATTRIBUTE);
    history.replaceState(null, "", "/");
  });

  it("ダークモードを選べないときは出さない", () => {
    render(<SchemePicker available={false} />);
    expect(screen.queryByLabelText("モックのカラーモード")).toBeNull();
  });

  it("選ぶと :root のカラーモードを置き、URL に残す", () => {
    history.replaceState(null, "", "/?x=1");
    render(<SchemePicker available={true} />);
    const picker = screen.getByLabelText("モックのカラーモード") as HTMLSelectElement;
    expect([...picker.options].map((o) => o.text)).toEqual(["ライトモード", "ダークモード"]);
    fireEvent.change(picker, { target: { value: "dark" } });
    expect(document.documentElement.getAttribute(SCHEME_ATTRIBUTE)).toBe("dark");
    expect(location.search).toBe("?x=1&scheme=dark");
    expect(picker.value).toBe("dark");
    fireEvent.change(picker, { target: { value: "light" } });
    expect(document.documentElement.getAttribute(SCHEME_ATTRIBUTE)).toBe("light");
  });

  it("ページを開いたときに URL のカラーモードを置き直す", () => {
    history.replaceState(null, "", "/?scheme=dark");
    restoreScheme();
    expect(document.documentElement.getAttribute(SCHEME_ATTRIBUTE)).toBe("dark");
  });

  it("画面の中の保存で動く起動では URL のカラーモードを読まない（利用者の環境のカラーモードに従う）", () => {
    vi.stubEnv("VITE_DATA_SOURCE", "storage");
    history.replaceState(null, "", "/?scheme=dark");
    restoreScheme();
    expect(document.documentElement.getAttribute(SCHEME_ATTRIBUTE)).toBeNull();
  });
});
