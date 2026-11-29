/*
 * Tabbar：nav 地标、当前页 aria-current、角标的读屏文字和 99+、中间操作放在正中、固定定位标记。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tabbar } from "../src/components/tabbar/tabbar";

afterEach(cleanup);

const ITEMS = [
  { id: "home", label: "首页", href: "/", icon: <svg /> },
  { id: "discover", label: "发现", href: "/d", icon: <svg />, badge: true },
  { id: "messages", label: "消息", href: "/m", icon: <svg />, badge: 120 },
  { id: "me", label: "我的", href: "/me", icon: <svg /> },
];

describe("Tabbar", () => {
  it("地标、当前页、角标读法、中间操作的位置", () => {
    const { container } = render(<Tabbar items={ITEMS} currentId="home" centerAction={<button type="button">发布</button>} />);
    const nav = screen.getByRole("navigation", { name: "主导航" });
    expect(within(nav).getByRole("link", { name: "首页" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: /^发现/ }).textContent).toBe("发现，有新内容");
    expect(within(nav).getByRole("link", { name: /^消息/ }).getAttribute("aria-current")).toBeNull();
    expect(within(nav).getByRole("link", { name: /^消息/ }).textContent).toBe("99+消息，120 条新消息");
    const order = [...nav.querySelectorAll(".ui-tabbar__item")].map((li) => li.textContent);
    expect(order[2]).toBe("发布");
    expect(container.querySelector(".ui-tabbar")!.hasAttribute("data-fixed")).toBe(true);
  });

  it("isFixed=false 时不固定；名称可以改", () => {
    const { container } = render(<Tabbar items={ITEMS} isFixed={false} aria-label="底部导航" />);
    expect(container.querySelector(".ui-tabbar")!.hasAttribute("data-fixed")).toBe(false);
    expect(screen.getByRole("navigation", { name: "底部导航" })).toBeTruthy();
  });
});
