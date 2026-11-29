/*
 * Ticker：区域命名、当前一条和位置、定时换条、悬停和暂停时不换、上一条下一条、只有一条时没有按钮。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Ticker } from "../src/components/ticker/ticker";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const ITEMS = [
  { id: "1", text: "公约更新", href: "/rules" },
  { id: "2", text: "周六维护" },
  { id: "3", text: "征文开始" },
];
const current = () => document.querySelector(".ui-ticker__item")!.textContent;

describe("Ticker", () => {
  it("区域、第一条是链接、位置仅读屏可见；定时换到下一条", () => {
    render(<Ticker items={ITEMS} interval={1000} />);
    expect(screen.getByRole("region", { name: "公告" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "公约更新" }).getAttribute("href")).toBe("/rules");
    expect(current()).toBe("公约更新，第 1 条，共 3 条");
    act(() => { vi.advanceTimersByTime(1000); });
    expect(current()).toBe("周六维护，第 2 条，共 3 条");
  });

  it("暂停后不换；上一条从第一条绕到最后一条", () => {
    render(<Ticker items={ITEMS} interval={1000} />);
    fireEvent.click(screen.getByRole("button", { name: "暂停滚动" }));
    expect(screen.getByRole("button", { name: "继续滚动" })).toBeTruthy();
    act(() => { vi.advanceTimersByTime(1500); });
    expect(current()).toMatch(/^公约更新/);
    fireEvent.click(screen.getByRole("button", { name: "上一条" }));
    expect(current()).toMatch(/^征文开始/);
    fireEvent.click(screen.getByRole("button", { name: "下一条" }));
    expect(current()).toMatch(/^公约更新/);
  });

  it("鼠标停在上面时不换", () => {
    render(<Ticker items={ITEMS} interval={1000} />);
    fireEvent.pointerEnter(screen.getByRole("region"), { pointerType: "mouse" });
    act(() => { vi.advanceTimersByTime(1500); });
    expect(current()).toMatch(/^公约更新/);
  });

  it("只有一条：没有按钮", () => {
    render(<Ticker items={ITEMS.slice(0, 1)} />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
