/*
 * Sparkline：读屏名称带概要；缺失值断线；aria-hidden 时没有名称。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sparkline } from "../src/components/sparkline/sparkline";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("Sparkline", () => {
  it("读成图片：名称 + 起止、最低、最高", () => {
    render(
      <I18nProvider locale="zh-CN">
        <Sparkline aria-label="近 5 天访问量" data={[1820, 1210, 2630, 1500, 2000]} />
      </I18nProvider>,
    );
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("近 5 天访问量，从 1,820 到 2,000，最低 1,210，最高 2,630");
  });

  it("缺失值让线断开（路径里有两段）", () => {
    const { container } = render(<Sparkline aria-label="错误数" data={[1, 2, null, 3, 4]} />);
    const d = container.querySelector(".ui-sparkline__line")!.getAttribute("d")!;
    expect(d.match(/M/g)).toHaveLength(2);
  });

  it("纵向拉满：最低在底、最高在顶（留出半个线宽）", () => {
    const { container } = render(<Sparkline aria-label="x" data={[0, 10]} height={20} />);
    expect(container.querySelector(".ui-sparkline__line")!.getAttribute("d")).toBe("M0,18.5L100,1.5");
  });

  it("aria-hidden：读屏跳过", () => {
    const { container } = render(<Sparkline aria-hidden data={[1, 2]} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.hasAttribute("role")).toBe(false);
  });

  it("没有数据：读成“暂无数据”，不画线", () => {
    const { container } = render(<Sparkline aria-label="x" data={[]} />);
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe("x，暂无数据");
    expect(container.querySelector(".ui-sparkline__line")).toBeNull();
  });
});

describe("Sparkline 加载中", () => {
  it("同样高的占位，对读屏隐藏；过了延迟才出现闪光；停够了换成线", () => {
    vi.useFakeTimers();
    try {
      const { container, rerender } = render(<Sparkline aria-label="访问量" data={[]} height={40} isLoading />);
      const root = container.firstElementChild as HTMLElement;
      expect(root.getAttribute("aria-hidden")).toBe("true");
      expect(root.style.height).toBe("40px");
      expect(root.querySelector(".ui-skeleton")).toBeNull();
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(root.querySelector(".ui-skeleton")).not.toBeNull();
      rerender(<Sparkline aria-label="访问量" data={[1, 3, 2]} height={40} />);
      expect(screen.queryByRole("img")).toBeNull();
      act(() => vi.advanceTimersByTime(loading.minVisible));
      expect(screen.getByRole("img").getAttribute("aria-label")).toMatch(/^访问量/);
    } finally {
      vi.useRealTimers();
    }
  });
});
