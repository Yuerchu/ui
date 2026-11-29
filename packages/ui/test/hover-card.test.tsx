/*
 * HoverCard：悬停延迟打开、移到卡片上不关、离开后关、键盘聚焦立刻打开、Esc 关闭、aria-describedby、同一时间只开一张。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HoverCard } from "../src/components/hover-card/hover-card";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const enter = (el: Element) => fireEvent.pointerEnter(el, { pointerType: "mouse" });
const leave = (el: Element) => fireEvent.pointerLeave(el, { pointerType: "mouse" });
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

const Two = () => (
  <>
    <HoverCard content="沈砚的资料">
      <a href="#a">沈砚</a>
    </HoverCard>
    <HoverCard content="唐嘉的资料">
      <a href="#b">唐嘉</a>
    </HoverCard>
  </>
);

describe("HoverCard", () => {
  it("鼠标停 500ms 打开；触发元素带 aria-describedby", () => {
    render(<Two />);
    const link = screen.getByRole("link", { name: "沈砚" });
    enter(link);
    wait(400);
    expect(screen.queryByRole("tooltip")).toBeNull();
    wait(150);
    const card = screen.getByRole("tooltip");
    expect(card.textContent).toBe("沈砚的资料");
    expect(link.getAttribute("aria-describedby")).toBe(card.id);
  });

  it("移到卡片上不关；离开卡片后关", () => {
    render(<Two />);
    const link = screen.getByRole("link", { name: "沈砚" });
    enter(link);
    wait(600);
    leave(link);
    enter(screen.getByRole("tooltip"));
    wait(1000);
    expect(screen.queryByRole("tooltip")).toBeTruthy();
    leave(screen.getByRole("tooltip"));
    wait(200);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("开着一张时移到另一个：几乎立刻切换，同一时间只有一张", () => {
    render(<Two />);
    const a = screen.getByRole("link", { name: "沈砚" });
    const b = screen.getByRole("link", { name: "唐嘉" });
    enter(a);
    wait(600);
    leave(a);
    enter(b);
    wait(100);
    const cards = screen.getAllByRole("tooltip");
    expect(cards).toHaveLength(1);
    expect(cards[0]!.textContent).toBe("唐嘉的资料");
  });

  it("Esc 关闭，鼠标还在上面也不会马上又打开", () => {
    render(<Two />);
    const link = screen.getByRole("link", { name: "沈砚" });
    enter(link);
    wait(600);
    fireEvent.keyDown(document, { key: "Escape" });
    wait(1000);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});
