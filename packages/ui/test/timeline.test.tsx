/*
 * Timeline：按天分组（区域以日期命名）、有序列表、time datetime、语气写成读屏文字、不分组。
 */
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Timeline } from "../src/components/timeline/timeline";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

const at = (day: number, h: number) => new Date(Date.UTC(2026, 9, day, h - 8, 0));
const ITEMS = [
  { id: "3", time: at(28, 17), title: "部署成功", tone: "success" as const },
  { id: "2", time: at(28, 9), title: "构建失败", tone: "danger" as const },
  { id: "1", time: at(27, 10), title: "项目已创建" },
];

describe("Timeline", () => {
  it("按天分组：每天一个以日期命名的区域，里面是有序列表", () => {
    render(
      <I18nProvider locale="zh-CN">
        <Timeline aria-label="部署历史" items={ITEMS} timeZone="Asia/Shanghai" />
      </I18nProvider>,
    );
    expect(screen.getByRole("group", { name: "部署历史" })).toBeTruthy();
    const days = screen.getAllByRole("region");
    expect(days.map((d) => d.getAttribute("aria-label"))).toEqual(["10月28日周三", "10月27日周二"]);
    expect(within(days[0]!).getAllByRole("listitem")).toHaveLength(2);
  });

  it("时间带 datetime；语气写成文字", () => {
    render(<Timeline items={ITEMS} timeZone="Asia/Shanghai" />);
    const time = document.querySelector("time")!;
    expect(time.getAttribute("datetime")).toBe(at(28, 17).toISOString());
    const items = screen.getAllByRole("listitem");
    expect(items[0]!.textContent).toContain("成功：部署成功");
    expect(items[1]!.textContent).toContain("失败：构建失败");
    expect(items[2]!.textContent).not.toContain("：");
  });

  it("不分组：一个列表，没有日期", () => {
    render(<Timeline items={ITEMS} groupByDay={false} />);
    expect(screen.queryAllByRole("region")).toHaveLength(0);
    expect(screen.getAllByRole("list")).toHaveLength(1);
  });
});

describe("Timeline 加载中", () => {
  it("还没有事件时画占位（对读屏隐藏，等待阶段看不见），aria-busy，读屏读说明；有事件时保留事件", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(<Timeline items={[]} isLoading loadingItemCount={2} loadingLabel="正在加载部署历史" />);
      const root = screen.getByRole("group", { name: "时间线" });
      expect(root.getAttribute("aria-busy")).toBe("true");
      expect(screen.getByText("正在加载部署历史")).toBeTruthy();
      const placeholder = container.querySelector<HTMLElement>("[data-loading]")!;
      expect(placeholder.getAttribute("aria-hidden")).toBe("true");
      expect(placeholder.querySelectorAll("li")).toHaveLength(2);
      expect(placeholder.dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(container.querySelector<HTMLElement>("[data-loading]")!.dataset.waiting).toBeUndefined();
      rerender(<Timeline items={ITEMS} isLoading groupByDay={false} />);
      expect(container.querySelector("[data-loading]")).toBeNull();
      expect(screen.getAllByRole("listitem")).toHaveLength(3);
      rerender(<Timeline items={ITEMS} groupByDay={false} />);
      expect(root.getAttribute("aria-busy")).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});
