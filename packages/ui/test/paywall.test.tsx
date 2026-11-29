/*
 * Paywall：锁定时按条件写标题、不渲染内容；价格（原价对读屏写明）、会员价、积分、已售；
 * 解锁后显示提示和内容，只在本页解锁时播报。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Paywall } from "../src/components/paywall/paywall";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

describe("Paywall", () => {
  it("锁定：以标题命名的区域，内容不渲染；价格、原价、会员价、已售、操作", () => {
    render(
      <Paywall condition="purchase" description="后半篇" price={{ amount: 9.9, original: 19.9, member: 6.9 }} sold={1280} action={<button type="button">购买</button>}>
        <p>秘密内容</p>
      </Paywall>,
    );
    const box = screen.getByRole("region", { name: "付费内容" });
    expect(screen.queryByText("秘密内容")).toBeNull();
    expect(within(box).getByText("后半篇")).toBeTruthy();
    const price = box.querySelector(".ui-paywall__price")!;
    expect(price.textContent).toBe("价格 ¥9.90原价 ¥19.90会员价 ¥6.90");
    expect(within(box).getByText("已售 1,280")).toBeTruthy();
    expect(within(box).getByRole("button", { name: "购买" })).toBeTruthy();
  });

  it("各条件的默认标题；积分按积分写；heading 可以覆盖", () => {
    const { rerender } = render(<Paywall condition="login" />);
    expect(screen.getByRole("region", { name: "登录后可见" })).toBeTruthy();
    rerender(<Paywall condition="points" price={{ amount: 1200 }} />);
    const box = screen.getByRole("region", { name: "积分兑换" });
    expect(box.querySelector(".ui-paywall__amount")!.textContent).toBe("1,200 积分");
    rerender(<Paywall condition="membership" heading="年度会员专享" headingLevel={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "年度会员专享" })).toBeTruthy();
  });

  it("本页从锁定变成解锁：显示提示和内容，并播报", () => {
    const { rerender } = render(<Paywall condition="purchase"><p>秘密内容</p></Paywall>);
    expect(lastAnnouncement()).toBe("");
    rerender(<Paywall condition="purchase" isUnlocked><p>秘密内容</p></Paywall>);
    expect(screen.getByText("秘密内容")).toBeTruthy();
    expect(document.querySelector(".ui-paywall__unlocked")!.textContent).toBe("已解锁");
    expect(screen.queryByRole("region")).toBeNull();
    expect(lastAnnouncement()).toBe("已解锁");
    // 焦点原来不在锁定框里：不抢焦点
    expect(document.activeElement).toBe(document.body);
  });

  it("按了锁定框里的按钮后解锁：焦点移到解锁提示上", () => {
    const buy = <button type="button">购买</button>;
    const { rerender } = render(<Paywall condition="purchase" action={buy}><p>内容</p></Paywall>);
    screen.getByRole("button", { name: "购买" }).focus();
    rerender(<Paywall condition="purchase" action={buy} isUnlocked><p>内容</p></Paywall>);
    expect(document.activeElement).toBe(document.querySelector(".ui-paywall__unlocked"));
  });

  it("一打开就已解锁的不播报", () => {
    render(<Paywall condition="login" isUnlocked unlockedMessage="已登录，内容如下"><p>内容</p></Paywall>);
    expect(screen.getByText("已登录，内容如下")).toBeTruthy();
    expect(lastAnnouncement()).toBe("");
  });
});
