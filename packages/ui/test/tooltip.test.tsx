/*
 * Tooltip：键盘聚焦时显示、aria-describedby 关联、Esc 关闭。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CopyIcon } from "../src/lib/icons";
import { Button } from "../src/components/button/button";
import { Tooltip, TooltipTrigger, TruncatedText } from "../src/components/tooltip/tooltip";

afterEach(cleanup);

const Example = () => (
  <TooltipTrigger>
    <Button variant="ghost" icon={<CopyIcon />} aria-label="复制链接" />
    <Tooltip>复制链接 · ⌘C</Tooltip>
  </TooltipTrigger>
);

const focusWithKeyboard = (el: HTMLElement) => {
  // React Aria 只在键盘交互后把聚焦当成"键盘聚焦"
  fireEvent.keyDown(document.body, { key: "Tab" });
  fireEvent.keyUp(document.body, { key: "Tab" });
  act(() => el.focus());
};

describe("Tooltip", () => {
  it("键盘聚焦时立即显示，并通过 aria-describedby 关联", () => {
    render(<Example />);
    const button = screen.getByRole("button", { name: "复制链接" });
    focusWithKeyboard(button);
    const tip = screen.getByRole("tooltip");
    expect(tip.textContent).toBe("复制链接 · ⌘C");
    expect(button.getAttribute("aria-describedby")).toBe(tip.id);
  });

  it("Esc 关闭，焦点不动", () => {
    render(<Example />);
    const button = screen.getByRole("button", { name: "复制链接" });
    focusWithKeyboard(button);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("不显示时不写 aria-describedby", () => {
    render(<Example />);
    expect(screen.getByRole("button", { name: "复制链接" }).hasAttribute("aria-describedby")).toBe(false);
  });
});

describe("TruncatedText", () => {
  it("未截断时不渲染 Tooltip、不进 Tab 顺序、不写 aria-describedby", () => {
    const { container } = render(<TruncatedText>简短标题</TruncatedText>);
    const el = container.querySelector(".ui-truncated-text") as HTMLElement;
    expect(el.hasAttribute("data-truncated")).toBe(false);
    expect(el.hasAttribute("tabindex")).toBe(false);
    expect(el.hasAttribute("aria-describedby")).toBe(false);
    fireEvent.mouseEnter(el);
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("单行溢出时启用 Tooltip，键盘聚焦显示全文并关联 aria-describedby", () => {
    let resizeCallback: ResizeObserverCallback | undefined;
    const OriginalRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      constructor(cb: ResizeObserverCallback) {
        resizeCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    };
    try {
      const { container } = render(<TruncatedText>一条超过容器宽度的完整文件路径说明</TruncatedText>);
      const el = container.querySelector(".ui-truncated-text") as HTMLElement;
      Object.defineProperty(el, "clientWidth", { configurable: true, value: 120 });
      Object.defineProperty(el, "scrollWidth", { configurable: true, value: 300 });
      act(() => {
        resizeCallback?.([], {} as ResizeObserver);
      });
      const truncated = container.querySelector(".ui-truncated-text") as HTMLElement;
      expect(truncated.hasAttribute("data-truncated")).toBe(true);
      expect(truncated.getAttribute("tabindex")).toBe("0");
      focusWithKeyboard(truncated);
      const tip = screen.getByRole("tooltip");
      expect(tip.textContent).toBe("一条超过容器宽度的完整文件路径说明");
      expect(truncated.getAttribute("aria-describedby")).toBe(tip.id);
      fireEvent.keyDown(truncated, { key: "Escape" });
      expect(screen.queryByRole("tooltip")).toBeNull();
    } finally {
      globalThis.ResizeObserver = OriginalRO;
    }
  });

  it("多行溢出按 scrollHeight 判断，不再溢出时自动关闭 Tooltip 能力", () => {
    const callbacks = new Map<Element, Set<ResizeObserverCallback>>();
    const OriginalRO = globalThis.ResizeObserver;
    globalThis.ResizeObserver = class {
      private cb: ResizeObserverCallback;
      constructor(cb: ResizeObserverCallback) {
        this.cb = cb;
      }
      observe(target: Element) {
        const list = callbacks.get(target) ?? new Set<ResizeObserverCallback>();
        list.add(this.cb);
        callbacks.set(target, list);
      }
      unobserve(target: Element) {
        callbacks.get(target)?.delete(this.cb);
      }
      disconnect() {}
    };
    const triggerResize = (target: Element) => {
      for (const cb of callbacks.get(target) ?? []) cb([], {} as ResizeObserver);
    };
    try {
      const { container } = render(
        <TruncatedText lines={2} tooltip="自定义全文提示">
          很长的多行说明内容
        </TruncatedText>,
      );
      const el = container.querySelector(".ui-truncated-text") as HTMLElement;
      Object.defineProperty(el, "clientHeight", { configurable: true, value: 44 });
      Object.defineProperty(el, "scrollHeight", { configurable: true, value: 96 });
      act(() => {
        triggerResize(el);
      });
      expect(el.getAttribute("data-lines")).toBe("multi");
      expect(el.hasAttribute("data-truncated")).toBe(true);
      focusWithKeyboard(el);
      expect(screen.getByRole("tooltip").textContent).toBe("自定义全文提示");

      // 容器变宽后不再溢出：同一节点保持挂载并恢复为普通静态文本
      Object.defineProperty(el, "scrollHeight", { configurable: true, value: 44 });
      act(() => {
        triggerResize(el);
      });
      expect(el.hasAttribute("data-truncated")).toBe(false);
      expect(el.hasAttribute("tabindex")).toBe(false);
      expect(screen.queryByRole("tooltip")).toBeNull();
    } finally {
      globalThis.ResizeObserver = OriginalRO;
    }
  });
});
