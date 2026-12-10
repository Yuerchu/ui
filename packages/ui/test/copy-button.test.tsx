/*
 * CopyButton：复制、状态和文字切换、读屏名称不变、keepWidth 固定宽度、失败、value 为函数。
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "../src/components/copy-button/copy-button";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let writeText = vi.fn(async (_text: string) => {});
beforeEach(() => {
  writeText = vi.fn(async (_text: string) => {});
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});
const written = () => writeText.mock.calls.map((c) => c[0]);
afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const shown = (button: HTMLElement) =>
  button.querySelector(".ui-copy-button__labels > [data-show]")?.textContent ?? button.textContent?.trim();

describe("CopyButton", () => {
  it("默认不锁定宽度：复制 value 后显示“已复制”并播报，读屏名称不变", async () => {
    render(<CopyButton value="dpl_1" label="复制部署 ID" copiedMessage="已复制部署 ID" />);
    const button = screen.getByRole("button", { name: "复制部署 ID" });
    expect(button.hasAttribute("data-keep-width")).toBe(false);
    expect(button.querySelector(".ui-copy-button__labels")).toBeNull();
    expect(shown(button)).toBe("复制部署 ID");
    fireEvent.click(button);
    await waitFor(() => expect(written()).toEqual(["dpl_1"]));
    await waitFor(() => expect(button.dataset.state).toBe("copied"));
    expect(shown(button)).toBe("已复制");
    expect(button.getAttribute("aria-label")).toBe("复制部署 ID");
    await waitFor(() => expect(lastAnnouncement()).toBe("已复制部署 ID"));
  });

  it("keepWidth：三种文字叠放撑开宽度，只显示当前状态", async () => {
    render(<CopyButton value="x" label="复制部署 ID" keepWidth />);
    const button = screen.getByRole("button", { name: "复制部署 ID" });
    expect(button.hasAttribute("data-keep-width")).toBe(true);
    const labels = button.querySelectorAll(".ui-copy-button__labels > *");
    expect([...labels].map((l) => l.textContent)).toEqual(["复制部署 ID", "已复制", "复制失败"]);
    expect([...labels].filter((l) => l.hasAttribute("data-show"))).toHaveLength(1);
    fireEvent.click(button);
    await waitFor(() => expect(button.dataset.state).toBe("copied"));
    expect(shown(button)).toBe("已复制");
  });

  it("value 是函数时点的时候才取，可以是 Promise", async () => {
    const get = vi.fn(async () => "https://x/invite");
    render(<CopyButton value={get} label="复制邀请链接" />);
    expect(get).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(written()).toEqual(["https://x/invite"]));
  });

  it("复制失败：显示“复制失败”，assertive 播报，onCopy(false)", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: vi.fn(async () => Promise.reject(new Error("denied"))) } });
    document.execCommand = vi.fn(() => false);
    const onCopy = vi.fn();
    render(<CopyButton value="x" onCopy={onCopy} />);
    await act(async () => void fireEvent.click(screen.getByRole("button")));
    expect(screen.getByRole("button").dataset.state).toBe("error");
    expect(onCopy).toHaveBeenCalledWith(false);
    await waitFor(() => expect(lastAnnouncement("assertive")).toContain("复制失败"));
  });

  it("iconOnly：没有文字，名称是 label", () => {
    render(<CopyButton value="x" label="复制 API Key" iconOnly />);
    const button = screen.getByRole("button", { name: "复制 API Key" });
    expect(button.querySelector(".ui-copy-button__labels")).toBeNull();
  });
});
