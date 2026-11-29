import { RuleTester } from "@typescript-eslint/rule-tester";
import { afterAll, describe, it } from "vitest";

RuleTester.afterAll = afterAll;
RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

export const tester = new RuleTester({
  languageOptions: { parserOptions: { ecmaFeatures: { jsx: true } } },
});

/** 简写：把字符串列表变成 invalid 用例 */
export const bad = (codes: string[], errors = 1) =>
  codes.map((code) => ({ code, errors: Array.from({ length: errors }, () => ({ messageId: "violation" as const })) }));
