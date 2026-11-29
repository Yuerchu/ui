/*
 * FloatingActions：没滚动时只有自己的按钮；滚过阈值出现回到顶部；往下滚收起、往上滚出现；
 * 焦点在里面时不收起；回到顶部滚到 0 并把焦点放到目标上。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FloatingActions } from "../src/components/floating-actions/floating-actions";

const scrollTo = (y: number) => {
  act(() => {
    Object.defineProperty(window, "scrollY", { value: y, configurable: true });
    window.dispatchEvent(new Event("scroll"));
  });
};

beforeEach(() => {
  Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  window.scrollTo = vi.fn() as typeof window.scrollTo;
});
afterEach(cleanup);

const group = () => screen.getByRole("group", { name: "快捷操作" });

describe("FloatingActions", () => {
  it("滚过阈值出现回到顶部；往下滚收起，往上滚出现", () => {
    render(<FloatingActions><button type="button" aria-label="发布" /></FloatingActions>);
    expect(screen.queryByRole("button", { name: "回到顶部" })).toBeNull();
    scrollTo(500);
    expect(screen.getByRole("button", { name: "回到顶部" })).toBeTruthy();
    expect(group().hasAttribute("data-hidden")).toBe(true);
    scrollTo(480);
    expect(group().hasAttribute("data-hidden")).toBe(false);
    // 往回滚不到 8px 不算换方向
    scrollTo(484);
    expect(group().hasAttribute("data-hidden")).toBe(false);
    scrollTo(520);
    expect(group().hasAttribute("data-hidden")).toBe(true);
  });

  it("焦点在里面时不收起", () => {
    render(<FloatingActions><button type="button" aria-label="发布" /></FloatingActions>);
    act(() => { screen.getByRole("button", { name: "发布" }).focus(); });
    scrollTo(600);
    expect(group().hasAttribute("data-hidden")).toBe(false);
  });

  it("回到顶部：滚到 0，焦点放到目标", () => {
    render(
      <>
        <h1 id="title">标题</h1>
        <FloatingActions topTargetId="title" />
      </>,
    );
    scrollTo(900);
    fireEvent.click(screen.getByRole("button", { name: "回到顶部" }));
    expect(window.scrollTo).toHaveBeenCalledWith(expect.objectContaining({ top: 0 }));
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "标题" }));
    expect(screen.getByRole("heading").getAttribute("tabindex")).toBe("-1");
  });

  it("没有按钮也没滚动时什么都不渲染", () => {
    const { container } = render(<FloatingActions />);
    expect(container.innerHTML).toBe("");
  });
});
