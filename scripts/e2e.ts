// npm run e2e: 段階 3 の入力記録の固定先を取り出し、画面を画面の中の保存で動く起動（npm run dev:storage）で開いて、
// MVP の受け入れ条件の E2E をブラウザで実行する。BE は起動しない。前提のデータは、Given のステップが画面の中の保存に入れる
import { e2eInputs, e2eSkipReason } from "./inputs.ts";
import { exportInputs, runBin } from "./run-bin.ts";

const skip = e2eSkipReason(process.cwd());
if (skip !== undefined) {
  console.log(skip);
  process.exit(0);
}
if (exportInputs(3) !== 0) {
  console.error("入力記録の固定先を取り出せない");
  process.exit(1);
}
const inputs = e2eInputs(process.cwd());
if (!inputs.ok) {
  console.error(inputs.message);
  process.exit(1);
}
const env = {
  ...process.env,
  E2E_FEATURES: inputs.value.features.join(","),
};
const now = new Date();
const pad = (value: number) => String(value).padStart(2, "0");
console.log(
  `E2E の開始: ${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`,
);
console.log(`E2E の対象: ${inputs.value.features.join("、")}`);
const generated = runBin("playwright-bdd", "bddgen", [], env);
if (generated !== 0) {
  process.exit(generated);
}
process.exit(runBin("@playwright/test", "playwright", ["test", ...process.argv.slice(2)], env));
