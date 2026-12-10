import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AppBar } from "../src/components/app-bar/app-bar";

afterEach(cleanup);

describe("AppBar", () => {
  it("渲染左中右插槽并在滚动超过阈值后设置 data-scrolled", () => {
    const { container } = render(
      <AppBar
        aria-label="应用顶栏"
        start={<span>品牌</span>}
        center={<span>搜索</span>}
        end={<span>通知</span>}
      />,
    );
    const bar = container.querySelector("header")!;
    expect(bar.hasAttribute("data-sticky")).toBe(true);
    expect(bar.hasAttribute("data-has-center")).toBe(true);
    expect(bar.hasAttribute("data-scrolled")).toBe(false);
    expect(screen.getByText("品牌")).toBeTruthy();
    expect(screen.getByText("搜索")).toBeTruthy();
    expect(screen.getByText("通知")).toBeTruthy();

    Object.defineProperty(window, "scrollY", { value: 12, configurable: true });
    fireEvent.scroll(window);
    expect(bar.hasAttribute("data-scrolled")).toBe(true);

    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    fireEvent.scroll(window);
    expect(bar.hasAttribute("data-scrolled")).toBe(false);
  });

  it("支持 bordered 与 embedded 标志", () => {
    const { container } = render(
      <AppBar sticky={false} elevateOnScroll={false} bordered embedded>
        <span>自定义顶栏</span>
      </AppBar>,
    );
    const bar = container.querySelector("header")!;
    expect(bar.hasAttribute("data-sticky")).toBe(false);
    expect(bar.hasAttribute("data-bordered")).toBe(true);
    expect(bar.hasAttribute("data-embedded")).toBe(true);
    expect(screen.getByText("自定义顶栏")).toBeTruthy();
  });
});
