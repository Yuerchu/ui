/*
 * ResendButton：发送 → 倒计时（按钮不可用）→ 重新发送；失败回到可点并 assertive 播报；返回秒数时按它倒计时；startCooling 一开始就倒计时。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ResendButton } from "../src/components/resend-button/resend-button";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  resetAnnouncements();
  vi.useRealTimers();
});

const press = async (el: HTMLElement) => {
  await act(async () => {
    fireEvent.keyDown(el, { key: "Enter" });
    fireEvent.keyUp(el, { key: "Enter" });
  });
};
const button = () => screen.getByRole("button");

describe("ResendButton", () => {
  it("发送成功：播报、调用 onSent、倒计时期间不可用，结束后变成“重新发送”并播报", async () => {
    const onSend = vi.fn(() => Promise.resolve());
    const onSent = vi.fn();
    render(<ResendButton cooldown={3} onSend={onSend} onSent={onSent} />);
    expect(button().textContent).toContain("发送验证码");
    await press(button());
    expect(onSend).toHaveBeenCalledTimes(1);
    expect(onSent).toHaveBeenCalledTimes(1);
    expect(lastAnnouncement()).toBe("验证码已发送");
    expect(screen.getByRole("button", { name: "3 秒后重发" })).toBeTruthy();
    expect(button().hasAttribute("disabled")).toBe(true);
    await act(async () => vi.advanceTimersByTime(1100));
    expect(screen.getByRole("button", { name: "2 秒后重发" })).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(2100));
    expect(screen.getByRole("button", { name: "重新发送" })).toBeTruthy();
    expect(button().hasAttribute("disabled")).toBe(false);
    expect(lastAnnouncement()).toBe("可以重新发送验证码了");
  });

  it("倒计时期间再按不会重复发送", async () => {
    const onSend = vi.fn();
    render(<ResendButton cooldown={5} onSend={onSend} />);
    await press(button());
    await press(button());
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it("失败（抛错或返回 false）：回到可以点，assertive 播报，不倒计时", async () => {
    const onSent = vi.fn();
    render(<ResendButton onSend={() => Promise.reject(new Error("x"))} onSent={onSent} />);
    await press(button());
    expect(screen.getByRole("button", { name: "发送验证码" })).toBeTruthy();
    expect(lastAnnouncement("assertive")).toBe("验证码发送失败，请稍后再试");
    expect(onSent).not.toHaveBeenCalled();
    cleanup();
    render(<ResendButton onSend={() => false} />);
    await press(button());
    expect(screen.getByRole("button", { name: "发送验证码" })).toBeTruthy();
  });

  it("onSend 返回秒数：按服务端给的时间倒计时", async () => {
    render(<ResendButton cooldown={60} onSend={() => 15} />);
    await press(button());
    expect(screen.getByRole("button", { name: "15 秒后重发" })).toBeTruthy();
  });

  it("startCooling：一开始就在倒计时，结束后是“重新发送”", async () => {
    render(<ResendButton startCooling cooldown={2} onSend={() => {}} />);
    expect(screen.getByRole("button", { name: "2 秒后重发" })).toBeTruthy();
    await act(async () => vi.advanceTimersByTime(2100));
    expect(screen.getByRole("button", { name: "重新发送" })).toBeTruthy();
  });
});
