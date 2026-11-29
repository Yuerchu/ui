/*
 * HoldButton：按住满了才执行、提前松手不执行；读屏点按改为确认对话框；说明不并进按钮名称；完成播报。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HoldButton } from "../src/components/hold-button/hold-button";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const sleep = (ms: number) => act(() => new Promise((r) => setTimeout(r, ms)));

describe("HoldButton", () => {
  it("名称就是按钮文字；按住的说明是 description，不并进名称", () => {
    render(
      <HoldButton actionLabel="删除项目" onConfirm={() => {}}>
        按住删除项目
      </HoldButton>,
    );
    const button = screen.getByRole("button", { name: "按住删除项目" });
    expect(button.getAttribute("aria-describedby")).toBeTruthy();
    expect(document.getElementById(button.getAttribute("aria-describedby")!)?.textContent).toBe("按住 1.2 秒确认");
  });

  it("键盘按住满 duration 才执行；完成播报 doneLabel", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldButton actionLabel="删除项目" doneLabel="已删除" duration={120} onConfirm={onConfirm}>
        按住删除项目
      </HoldButton>,
    );
    const button = screen.getByRole("button", { name: "按住删除项目" });
    act(() => button.focus());
    fireEvent.keyDown(button, { key: " " });
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
    fireEvent.keyUp(button, { key: " " });
    await waitFor(() => expect(lastAnnouncement()).toBe("已删除"));
  });

  it("提前松手：不执行", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldButton actionLabel="删除项目" duration={400} onConfirm={onConfirm}>
        按住删除项目
      </HoldButton>,
    );
    const button = screen.getByRole("button", { name: "按住删除项目" });
    act(() => button.focus());
    fireEvent.keyDown(button, { key: " " });
    await sleep(80);
    fireEvent.keyUp(button, { key: " " });
    await sleep(500);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("读屏点按（virtual）：不直接执行，弹出确认对话框；确认后才执行", async () => {
    const onConfirm = vi.fn();
    render(
      <HoldButton actionLabel="删除项目" onConfirm={onConfirm}>
        按住删除项目
      </HoldButton>,
    );
    // 读屏的“点按”：只有 click，没有按下和抬起
    fireEvent.click(screen.getByRole("button", { name: "按住删除项目" }));
    const dialog = await screen.findByRole("alertdialog", { name: "删除项目？" });
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "删除项目" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledTimes(1));
  });
});
