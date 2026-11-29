/*
 * RelativeTime：<time datetime>、读屏能读到完整时间、悬停 600ms 浮出、不传 now 时到点自动更新、英文。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RelativeTime } from "../src/components/relative-time/relative-time";
import { UIProvider } from "../src/lib/ui-provider";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const NOW = Date.UTC(2026, 10, 7, 7, 0);
const TZ = "Asia/Shanghai";

describe("RelativeTime", () => {
  it("渲染 <time datetime>；隐藏文字里有完整时间", () => {
    const { container } = render(<RelativeTime date={NOW - 3 * 60_000} now={NOW} timeZone={TZ} />);
    const time = container.querySelector("time")!;
    expect(time.getAttribute("datetime")).toBe("2026-11-07T06:57:00.000Z");
    expect(time.textContent).toMatch(/^3分钟前，2026年11月7日.*14:57:00/);
  });

  it("悬停 600 毫秒后浮出完整时间，离开就收起", () => {
    vi.useFakeTimers();
    const { container } = render(<RelativeTime date={NOW - 3 * 60_000} now={NOW} timeZone={TZ} />);
    const time = container.querySelector("time")!;
    fireEvent.pointerEnter(time, { pointerType: "mouse" });
    expect(container.querySelector(".ui-relative-time__full")).toBeNull();
    act(() => vi.advanceTimersByTime(600));
    expect(container.querySelector(".ui-relative-time__full")!.getAttribute("aria-hidden")).toBe("true");
    fireEvent.pointerLeave(time, { pointerType: "mouse" });
    expect(container.querySelector(".ui-relative-time__full")).toBeNull();
  });

  it("不传 now：到点自动更新", () => {
    vi.useFakeTimers({ now: NOW });
    const { container } = render(<RelativeTime date={NOW - 2 * 60_000} timeZone={TZ} />);
    expect(container.querySelector("time")!.firstChild!.textContent).toBe("2分钟前");
    act(() => vi.advanceTimersByTime(60_000));
    expect(container.querySelector("time")!.firstChild!.textContent).toBe("3分钟前");
  });

  it("英文", () => {
    render(
      <UIProvider locale="en-US">
        <RelativeTime date={NOW - 3 * 60_000} now={NOW} timeZone={TZ} />
      </UIProvider>,
    );
    expect(screen.getByText(/3 minutes ago/)).toBeTruthy();
  });
});
