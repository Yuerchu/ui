/*
 * 每个示例都跑一遍 axe 无障碍扫描。示例同时是文档和测试用例。
 * jsdom 没有布局，颜色对比度由 docgen 在 token 层面检查，这里关掉 color-contrast。
 */
import { cleanup, render } from "@testing-library/react";
import axe from "axe-core";
import type { ComponentType } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { createSerialQueue } from "./serial-queue";

afterEach(cleanup);

/**
 * axe 同一时间只能跑一次：上一次没跑完就开始新的，会立刻抛 "Axe is already running"。
 * 机器忙时某个示例的扫描会超过测试的超时，vitest 已经去跑下一个，那次扫描还留在后台；后面的示例失败得很快，
 * 全部在它结束之前跑完，于是一条超时变成上百条 "already running"（2026-11 的本地全量跑里出现过 4 次，每次起点都是同一个示例）。
 * 所以扫描排成一队，后一个等前一个跑完；并且给扫描比默认 5 秒宽的超时，机器忙时慢一点不算失败。
 */
const serial = createSerialQueue();
const SCAN_TIMEOUT = 30_000;

/**
 * jsdom 里跑不动的示例：虚拟滚动的表格和列表（jsdom 没有布局，虚拟滚动算不出可见范围，会把所有行都渲染出来，内存会爆或超时）。
 * 这些页面由浏览器测试的 axe（apps/docs/e2e/a11y.spec.ts）检查。
 */
const BROWSER_ONLY = new Set(["data-table.examples.tsx › Virtualized", "grid-list.examples.tsx › MarqueeVirtual"]);

const modules = import.meta.glob<Record<string, ComponentType>>("../src/components/*/*.examples.tsx", { eager: true });
const cases = Object.entries(modules).flatMap(([file, mod]) =>
  Object.entries(mod)
    .map(([name, Example]) => ({ file: file.split("/").at(-1)!, name, Example }))
    .filter((c) => !BROWSER_ONLY.has(`${c.file} › ${c.name}`)),
);

describe("示例的无障碍扫描", () => {
  it("找到了示例", () => expect(cases.length).toBeGreaterThan(0));

  it.each(cases)(
    "$file › $name",
    async ({ Example }) => {
      const { container } = render(
        <main>
          <Example />
        </main>,
      );
      const result = await serial(() => axe.run(container, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } }));
      const summary = result.violations.map((v) => `${v.id}: ${v.help}（${v.nodes.map((n) => n.target.join(" ")).join("; ")}）`);
      expect(summary).toEqual([]);
    },
    SCAN_TIMEOUT,
  );
});
