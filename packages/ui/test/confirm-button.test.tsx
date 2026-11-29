/*
 * ConfirmButton：按下后原地询问、焦点在“取消”；Esc / 取消回到按钮（焦点回来）；点外面取消（焦点不抢）；
 * 确认执行、完成播报后回到原样；失败回到询问。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmButton } from "../src/components/confirm-button/confirm-button";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
  vi.useRealTimers();
});

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("ConfirmButton", () => {
  it("按下后原地询问：分组以询问命名，焦点在“取消”", () => {
    render(
      <ConfirmButton question="删除“Vim 快捷键方案”？" confirmLabel="删除" onConfirm={() => {}}>
        删除方案
      </ConfirmButton>,
    );
    press(screen.getByRole("button", { name: "删除方案" }));
    expect(screen.getByRole("group", { name: "删除“Vim 快捷键方案”？" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "取消" }));
    expect(screen.getByRole("button", { name: "删除" })).toBeTruthy();
  });

  it("未传 question 时默认为按钮文字加问号", () => {
    render(<ConfirmButton onConfirm={() => {}}>删除项目</ConfirmButton>);
    press(screen.getByRole("button", { name: "删除项目" }));
    expect(screen.getByRole("group", { name: "删除项目？" })).toBeTruthy();
  });

  it("Esc 和“取消”回到按钮，焦点回到按钮上，不执行", () => {
    const onConfirm = vi.fn();
    render(<ConfirmButton onConfirm={onConfirm}>删除项目</ConfirmButton>);
    press(screen.getByRole("button", { name: "删除项目" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(screen.queryByRole("group")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "删除项目" }));
    press(screen.getByRole("button", { name: "删除项目" }));
    press(screen.getByRole("button", { name: "取消" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "删除项目" }));
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("点组件外面：取消，焦点不抢回来", () => {
    render(
      <>
        <ConfirmButton onConfirm={() => {}}>删除项目</ConfirmButton>
        <input aria-label="别处" />
      </>,
    );
    press(screen.getByRole("button", { name: "删除项目" }));
    const elsewhere = screen.getByRole("textbox", { name: "别处" });
    fireEvent.pointerDown(elsewhere);
    elsewhere.focus();
    expect(screen.queryByRole("group")).toBeNull();
    expect(document.activeElement).toBe(elsewhere);
  });

  it("确认：执行，播报结果，2 秒后回到按钮", async () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn(() => Promise.resolve());
    render(
      <ConfirmButton confirmLabel="删除" doneLabel="已删除" onConfirm={onConfirm}>
        删除项目
      </ConfirmButton>,
    );
    press(screen.getByRole("button", { name: "删除项目" }));
    await act(async () => press(screen.getByRole("button", { name: "删除" })));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    const done = () => document.querySelector(".ui-confirm-button__done");
    expect(done()?.textContent).toBe("已删除");
    expect(lastAnnouncement()).toBe("已删除");
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "删除项目" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "删除项目" })).toBeTruthy();
  });

  it("失败：回到询问状态，可以重试", async () => {
    let fail = true;
    render(
      <ConfirmButton confirmLabel="撤销" onConfirm={() => (fail ? Promise.reject(new Error("x")) : Promise.resolve())}>
        撤销访问
      </ConfirmButton>,
    );
    press(screen.getByRole("button", { name: "撤销访问" }));
    await act(async () => press(screen.getByRole("button", { name: "撤销" })));
    expect(screen.getByRole("group", { name: "撤销访问？" })).toBeTruthy();
    fail = false;
    await act(async () => press(screen.getByRole("button", { name: "撤销" })));
    expect(screen.queryByRole("group")).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "撤销访问" }));
  });
});
