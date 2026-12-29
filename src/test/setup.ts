import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
  // 画面の中の保存（localStorage）を、試験ごとに空にする
  localStorage.clear();
});
