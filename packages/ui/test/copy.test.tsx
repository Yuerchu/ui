/*
 * lib/copy：有 navigator.clipboard 时用它；没有它（非安全上下文：内网 http、部分 WebView）或被拒绝时退回 execCommand；
 * 都失败时状态是 error、立即播报，过一会儿回到 idle。CodeBlock 失败时按钮显示"复制失败"（之前失败了用户看不到）。
 */
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CodeBlock } from "../src/components/code-block/code-block";
import { copyText, useCopy } from "../src/lib/copy";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

const setClipboard = (value: unknown) => Object.defineProperty(navigator, "clipboard", { value, configurable: true });

afterEach(() => {
  cleanup();
  resetAnnouncements();
  vi.useRealTimers();
  setClipboard(undefined);
});

describe("copyText", () => {
  it("有 navigator.clipboard 时用它", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    setClipboard({ writeText });
    await copyText("你好");
    expect(writeText).toHaveBeenCalledWith("你好");
  });

  it("没有 navigator.clipboard（非安全上下文）时退回 execCommand，用完删掉临时的 textarea", async () => {
    setClipboard(undefined);
    const exec = vi.fn().mockReturnValue(true);
    document.execCommand = exec;
    await copyText("内网地址");
    expect(exec).toHaveBeenCalledWith("copy");
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("navigator.clipboard 被拒绝时也退回 execCommand", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("NotAllowedError")) });
    const exec = vi.fn().mockReturnValue(true);
    document.execCommand = exec;
    await copyText("x");
    expect(exec).toHaveBeenCalledWith("copy");
  });

  it("execCommand 也失败时抛错", async () => {
    setClipboard(undefined);
    document.execCommand = vi.fn().mockReturnValue(false);
    await expect(copyText("x")).rejects.toThrow();
  });
});

describe("useCopy", () => {
  it("失败：state 变成 error，立即播报（assertive），1.6 秒后回到 idle", async () => {
    vi.useFakeTimers();
    setClipboard(undefined);
    document.execCommand = vi.fn().mockReturnValue(false);
    const { result } = renderHook(() => useCopy());
    await act(async () => {
      expect(await result.current.copy("x")).toBe(false);
    });
    expect(result.current.state).toBe("error");
    expect(lastAnnouncement("assertive")).toBe("复制失败，请手动选择文字复制");
    act(() => vi.advanceTimersByTime(1600));
    expect(result.current.state).toBe("idle");
  });
});

describe("CodeBlock", () => {
  it("复制失败时按钮变成失败状态（读屏名称不变，结果靠播报）", async () => {
    setClipboard({ writeText: vi.fn().mockRejectedValue(new Error("denied")) });
    document.execCommand = vi.fn().mockReturnValue(false);
    render(<CodeBlock code="pnpm add @yuerchu/ui" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "复制代码" })));
    await waitFor(() => expect(screen.getByRole("button", { name: "复制代码" }).getAttribute("data-state")).toBe("error"));
  });
});
