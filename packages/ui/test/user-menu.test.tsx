/*
 * UserMenu：没登录显示登录入口；头像按钮是 disclosure，面板里身份、数字、操作、宫格；Esc 收起回到按钮；
 * 鼠标悬停展开、离开收起，焦点在里面时不因鼠标离开收起。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UserMenu } from "../src/components/user-menu/user-menu";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

function view() {
  return render(
    <UserMenu
      user={{ name: "陈志远", description: "临检主管技师" }}
      stats={[
        { label: "待复核", value: "12 份" },
        { label: "质控积分", value: "2,340" },
      ]}
      action={<button type="button">值班签到</button>}
      shortcuts={[
        { label: "待检标本", href: "#specimens" },
        { label: "质控记录", href: "#qc-logs" },
      ]}
      footer={<button type="button">退出登录</button>}
    />,
  );
}

describe("UserMenu", () => {
  it("没登录时只显示登录入口", () => {
    render(<UserMenu user={null} signIn={<button type="button">登录</button>} />);
    expect(screen.getByRole("button", { name: "登录" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /的账户/ })).toBeNull();
  });

  it("头像按钮展开以名字命名的面板：身份、数字、签到、常用入口；Esc 收起并回到按钮", () => {
    view();
    const trigger = screen.getByRole("button", { name: "陈志远的账户" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    press(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    const panel = screen.getByRole("region", { name: "陈志远" });
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    expect(within(panel).getByText("临检主管技师")).toBeTruthy();
    expect(within(panel).getByText("12 份").closest("div")!.textContent).toBe("待复核12 份");
    expect(within(panel).getByRole("button", { name: "值班签到" })).toBeTruthy();
    expect(within(within(panel).getByRole("list", { name: "常用入口" })).getAllByRole("link")).toHaveLength(2);
    act(() => within(panel).getByRole("button", { name: "值班签到" }).focus());
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger);
  });

  describe("悬停", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());
    const hover = (el: Element, type: "pointerenter" | "pointerleave") =>
      type === "pointerenter" ? fireEvent.pointerEnter(el, { pointerType: "mouse" }) : fireEvent.pointerLeave(el, { pointerType: "mouse" });

    it("鼠标停一会儿展开，离开一会儿收起", () => {
      const { container } = view();
      const root = container.querySelector(".ui-user-menu")!;
      hover(root, "pointerenter");
      act(() => vi.advanceTimersByTime(200));
      expect(screen.getByRole("button", { name: "陈志远的账户" }).getAttribute("aria-expanded")).toBe("true");
      hover(root, "pointerleave");
      act(() => vi.advanceTimersByTime(300));
      expect(screen.getByRole("button", { name: "陈志远的账户" }).getAttribute("aria-expanded")).toBe("false");
    });

    it("焦点在菜单里时鼠标离开不收起", () => {
      const { container } = view();
      const root = container.querySelector(".ui-user-menu")!;
      const trigger = screen.getByRole("button", { name: "陈志远的账户" });
      press(trigger);
      act(() => trigger.focus());
      hover(root, "pointerenter");
      hover(root, "pointerleave");
      act(() => vi.advanceTimersByTime(500));
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
    });
  });
});
