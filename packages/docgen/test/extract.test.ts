/*
 * extractComponents 用 TypeScript checker 读组件 props。
 * TypeScript 的 fileName 在 Windows 上也是 `/`，path.resolve 是 `\`，不统一就会把组件自己的 prop 当成外部继承。
 * 不能把假的反斜杠路径传给 extractComponents：Linux 上 readdirSync 会 ENOENT。
 */
import path from "node:path";
import { expect, test } from "vitest";
import { extractComponents, sourcePackage } from "../src/extract-components.ts";

const uiRoot = path.resolve(import.meta.dirname, "../../ui");

test("正斜杠的 fileName 对反斜杠的 uiRoot，算组件自己的文件", () => {
  expect(
    sourcePackage(
      "C:/Users/foo/packages/ui/src/components/button/button.tsx",
      "C:\\Users\\foo\\packages\\ui",
    ),
  ).toBeNull();
});

test("node_modules 里的声明来自对应的包", () => {
  expect(
    sourcePackage(
      "C:/Users/foo/packages/ui/node_modules/react-aria-components/dist/types.d.ts",
      "C:\\Users\\foo\\packages\\ui",
    ),
  ).toBe("react-aria-components");
});

// 要对全部组件建一次 TypeScript 程序，机器忙时要七八秒（推送钩子里和类型检查前后脚跑）：时限放宽到 30 秒
test("extractComponents 能读到 Button.variant 默认值", () => {
  const { components } = extractComponents(uiRoot);
  const variant = components
    .find((c) => c.slug === "button")
    ?.exports.find((e) => e.name === "Button")
    ?.props.find((p) => p.name === "variant");
  expect(variant?.default?.replace(/^["']|["']$/g, "")).toBe("primary");
}, 30_000);
