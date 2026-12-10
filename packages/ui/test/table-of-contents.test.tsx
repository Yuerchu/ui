/*
 * TableOfContents：常规目录与 rail 形态；Tab 聚焦直接展开、离开收起；点击跳转更新当前节与短横条标记。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TableOfContents } from "../src/components/table-of-contents/table-of-contents";

afterEach(cleanup);

const ITEMS = [
  { id: "sec-1", label: "背景", level: 2 as const },
  { id: "sec-2", label: "方案", level: 2 as const },
  { id: "sec-3", label: "细节", level: 3 as const },
  { id: "sec-4", label: "结论", level: 2 as const },
];

describe("TableOfContents", () => {
  it("默认形态：渲染带名称的 nav、data-variant=\"default\" 与 aria-current", () => {
    render(<TableOfContents aria-label="文档目录" items={ITEMS} activeId="sec-2" />);
    const nav = screen.getByRole("navigation", { name: "文档目录" });
    expect(nav.getAttribute("data-variant")).toBe("default");
    expect(screen.getByRole("link", { name: "方案" }).getAttribute("aria-current")).toBe("location");
    expect(nav.querySelector(".ui-toc__bars")).toBeNull();
  });

  it("rail 形态：短横条标出当前节与紧邻节；聚焦链接立即展开，失焦收起；点击回调 onActiveChange", () => {
    const onActiveChange = vi.fn();
    render(<TableOfContents variant="rail" aria-label="对话大纲" items={ITEMS} activeId="sec-2" onActiveChange={onActiveChange} />);
    const nav = screen.getByRole("navigation", { name: "对话大纲" });
    expect(nav.getAttribute("data-variant")).toBe("rail");
    expect(nav.hasAttribute("data-expanded")).toBe(false);

    const bars = Array.from(nav.querySelectorAll(".ui-toc__bar"));
    expect(bars).toHaveLength(4);
    expect(bars[0]!.hasAttribute("data-near")).toBe(true);
    expect(bars[1]!.hasAttribute("data-active")).toBe(true);
    expect(bars[2]!.hasAttribute("data-near")).toBe(true);
    expect(bars[3]!.hasAttribute("data-near")).toBe(false);

    // Tab 聚焦任意链接直接展开，失焦收起
    const link = screen.getByRole("link", { name: "背景" });
    act(() => link.focus());
    expect(nav.hasAttribute("data-expanded")).toBe(true);

    fireEvent.click(screen.getByRole("link", { name: "结论" }));
    expect(onActiveChange).toHaveBeenCalledWith("sec-4");

    act(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(nav.hasAttribute("data-expanded")).toBe(false);
  });
});
