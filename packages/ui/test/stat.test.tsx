/*
 * Stat：分组名称、数值格式、变化量的方向和好坏（读屏读出“变好 / 变差”）、加载中。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Stat } from "../src/components/stat/stat";
import { loading } from "../src/lib/motion-tokens";

// jsdom 里 NumberFlow 的自定义元素不能更新：换成空的替身，文字只看给读屏的那一份（AnimatedNumber 自己的测试覆盖它）
vi.mock("@number-flow/react", () => ({ default: () => <span data-flow aria-hidden="true" /> }));

afterEach(cleanup);
const zh = (ui: ReactElement) => render(<I18nProvider locale="zh-CN">{ui}</I18nProvider>);

describe("Stat", () => {
  it("以指标名称命名的分组；数值按格式；上涨默认是好的", () => {
    zh(<Stat label="本月收入" value={261_700} valueFormat={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }} delta={0.124} deltaLabel="较上月" />);
    const group = screen.getByRole("group", { name: "本月收入" });
    expect(group.querySelector(".ui-stat__value")?.textContent).toBe("¥261,700");
    const delta = group.querySelector<HTMLElement>(".ui-stat__delta")!;
    expect(delta.dataset.tone).toBe("good");
    expect(delta.dataset.direction).toBe("up");
    expect(delta.textContent).toBe("+12.4%较上月，变好");
  });

  it("positiveIs=down：下降是好的，上涨是坏的", () => {
    zh(<Stat label="错误率" value="0.42%" delta={0.05} positiveIs="down" />);
    const delta = screen.getByRole("group").querySelector<HTMLElement>(".ui-stat__delta")!;
    expect(delta.dataset.tone).toBe("bad");
    expect(delta.textContent).toContain("变差");
  });

  it("neutral 和没有变化：灰色，不读好坏，没有箭头", () => {
    zh(<Stat label="页面数" value={1284} delta={0} />);
    const delta = screen.getByRole("group").querySelector<HTMLElement>(".ui-stat__delta")!;
    expect(delta.dataset.tone).toBe("neutral");
    expect(delta.querySelector("svg")).toBeNull();
    expect(delta.textContent).toBe("0%");
  });

  it("trend：迷你趋势图以“指标近期走向”命名", () => {
    zh(<Stat label="活跃用户" value={18420} trend={[1, 3, 2]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("活跃用户近期走向，从 1 到 2，最低 1，最高 3");
  });

  it("加载中：数值换成骨架，不显示变化量和趋势", () => {
    zh(<Stat label="转化率" value={0.03} delta={0.1} trend={[1, 2]} isLoading />);
    const group = screen.getByRole("group");
    expect(group.querySelector(".ui-stat__value")).toBeNull();
    expect(group.querySelector(".ui-stat__delta")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
    expect(group.getAttribute("aria-busy")).toBe("true");
  });

  it("加载时机：等待阶段占位看不见；占位出现后停够了才换成数值", () => {
    vi.useFakeTimers();
    try {
      const view = (isLoading: boolean) => <Stat label="收入" value={1200} isLoading={isLoading} />;
      const { container, rerender } = zh(view(true));
      const skeleton = () => container.querySelector<HTMLElement>(".ui-stat__skeleton");
      expect(skeleton()!.dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(skeleton()!.dataset.waiting).toBeUndefined();
      rerender(<I18nProvider locale="zh-CN">{view(false)}</I18nProvider>);
      expect(skeleton()).not.toBeNull();
      act(() => vi.advanceTimersByTime(loading.minVisible));
      expect(skeleton()).toBeNull();
      expect(container.querySelector(".ui-stat__value")).not.toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it("数值和变化量交给 AnimatedNumber；文字值、科学计数法直接显示", () => {
    zh(<Stat label="收入" value={1200} delta={0.1} />);
    const group = screen.getByRole("group");
    expect(group.querySelectorAll(".ui-animated-number")).toHaveLength(2);
    cleanup();
    zh(<Stat label="耗时" value="3 天" />);
    expect(screen.getByRole("group").querySelector(".ui-animated-number")).toBeNull();
    cleanup();
    zh(<Stat label="粒子数" value={6.02e23} valueFormat={{ notation: "scientific" }} />);
    const value = screen.getByRole("group").querySelector(".ui-stat__value")!;
    expect(value.querySelector(".ui-animated-number")).toBeNull();
    expect(value.textContent).toBe("6.02E23");
  });

  it("showChange 传给数值：数值变化时浮出差值，颜色跟着 positiveIs", () => {
    const { rerender } = zh(<Stat label="排队中" value={14} positiveIs="down" showChange />);
    rerender(
      <I18nProvider locale="zh-CN">
        <Stat label="排队中" value={17} positiveIs="down" showChange />
      </I18nProvider>,
    );
    const hint = screen.getByRole("group").querySelector<HTMLElement>(".ui-animated-number__change")!;
    expect(hint.textContent).toBe("+3");
    expect(hint.dataset.tone).toBe("bad");
  });
});
