/*
 * TableOfContents：nav landmark、页内锚点、滚动时当前节的判断。
 */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TableOfContents } from "../src/components/table-of-contents/table-of-contents";

afterEach(cleanup);

const items = [
  { id: "a", label: "安装", level: 2 as const },
  { id: "b", label: "配置", level: 2 as const },
  { id: "c", label: "主题", level: 3 as const },
];

// jsdom 没有布局，scrollHeight 是 0，会被当成“已经滚到页面底部”。给页面一个高度
Object.defineProperty(document.documentElement, "scrollHeight", { value: 5000, configurable: true });

/** 按给定的 top 值摆放标题（jsdom 没有布局） */
function placeHeadings(tops: Record<string, number>) {
  for (const [id, top] of Object.entries(tops)) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("h2");
      el.id = id;
      document.body.append(el);
    }
    el.getBoundingClientRect = () => ({ top }) as DOMRect;
  }
}

describe("TableOfContents", () => {
  it("带名称的 nav，链接指向标题的 id", () => {
    placeHeadings({ a: 0, b: 500, c: 900 });
    render(<TableOfContents items={items} />);
    expect(screen.getByRole("navigation", { name: "本页目录" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "配置" }).getAttribute("href")).toBe("#b");
  });

  it("当前节：滚过顶部 offset 的最后一个标题", async () => {
    placeHeadings({ a: -800, b: 40, c: 400 });
    render(<TableOfContents items={items} />);
    expect(screen.getByRole("link", { name: "配置" }).getAttribute("aria-current")).toBe("location");
    placeHeadings({ a: -1200, b: -400, c: 20 });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    // 滚动后在下一帧更新
    await waitFor(() => expect(screen.getByRole("link", { name: "主题" }).getAttribute("aria-current")).toBe("location"));
  });
});
