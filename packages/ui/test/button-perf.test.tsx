/*
 * Button 的挂载开销（#566）：文字、图标、等待状态从没变过的按钮不挂替换动画（TextMorph、AnimatePresence、宽度跟随），
 * 第一次变化时才挂上。门禁是结构上的（数挂了几个 AnimatePresence，结果确定，不受机器负载影响）；
 * 计时只拦住数量级的退化（全量单测并行时计时会抖到 2～3 倍，不适合做细的门槛）。
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { useLayoutEffect } from "react";
import { Button as AriaButton } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";

const presences = vi.hoisted(() => ({ count: 0 }));
const widthAnimations = vi.hoisted(() => vi.fn(() => ({ then: () => {}, stop: () => {} })));
vi.mock("motion/react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("motion/react")>();
  const Original = actual.AnimatePresence;
  return {
    ...actual,
    animate: widthAnimations,
    AnimatePresence: (props: ComponentProps<typeof Original>) => {
      presences.count++;
      return <Original {...props} />;
    },
  };
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  widthAnimations.mockClear();
});

const Icon = () => <svg aria-hidden="true" />;
const Check = () => <svg aria-hidden="true" data-check="" />;

describe("Button 的替换动画用到才挂", () => {
  it("静态的文字按钮、图标按钮、带图标的文字按钮：一个 AnimatePresence 都不挂，重渲染也不挂", () => {
    presences.count = 0;
    const view = render(
      <>
        <Button>保存</Button>
        <Button aria-label="复制" icon={<Icon />} />
        <Button icon={<Icon />}>复制链接</Button>
      </>,
    );
    view.rerender(
      <>
        <Button>保存</Button>
        <Button aria-label="复制" icon={<Icon />} />
        <Button icon={<Icon />}>复制链接</Button>
      </>,
    );
    expect(presences.count).toBe(0);
    expect(document.querySelector(".ui-text-morph")).toBeNull();
  });

  it("文字第一次变化时换成逐字结构；图标第一次变化时挂上替换动画", () => {
    const view = render(<Button icon={<Icon />}>复制链接</Button>);
    presences.count = 0;
    act(() => view.rerender(<Button icon={<Check />}>已复制</Button>));
    expect(presences.count).toBeGreaterThan(0);
    expect(document.querySelector(".ui-text-morph")).not.toBeNull();
    expect(document.querySelector(".ui-button")!.textContent).toBe("已复制");
    expect(document.querySelector("[data-check]")).not.toBeNull();
  });
});

describe("Button 第一次替换的旧内容", () => {
  it("同类型图标改过 props 后，第一次替换保留最近提交的图标而不是初始图标", () => {
    const committed: string[] = [];
    function UpdatedIcon({ value }: { value: string }) {
      useLayoutEffect(() => {
        committed.push(value);
      });
      return <svg aria-hidden="true" data-value={value} />;
    }
    const view = render(<Button icon={<UpdatedIcon value="initial" />}>保存</Button>);
    view.rerender(<Button icon={<UpdatedIcon value="latest" />}>保存</Button>);
    committed.length = 0;
    view.rerender(<Button icon={<Check />}>保存</Button>);
    expect(committed).toContain("latest");
    expect(committed).not.toContain("initial");
  });

  it.each(["New", "node"])("ReactNode 更新后首次变成字符串 %s，宽度从最近的节点量起", (text) => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { width: (this.textContent ?? "").length * 10 } as DOMRect;
    });
    const view = render(<Button><strong>Initial</strong></Button>);
    view.rerender(<Button><strong>Latest node label</strong></Button>);
    view.rerender(<Button>{text}</Button>);
    expect(widthAnimations).toHaveBeenCalledWith(
      document.querySelector(".ui-button__label"),
      { width: [170, text.length * 10] },
      expect.anything(),
    );
    expect(document.querySelector(".ui-button")!.textContent).toBe(text);
  });
});

describe("Button 的首次等待", () => {
  it.each([
    { initiallyPending: true, withIcon: false },
    { initiallyPending: true, withIcon: true },
    { initiallyPending: false, withIcon: false },
    { initiallyPending: false, withIcon: true },
  ])("初始等待 $initiallyPending，左图标 $withIcon：延迟显示、至少停留、期间拦截点击", ({ initiallyPending, withIcon }) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const onPress = vi.fn();
    const content = (isPending: boolean) => <Button isPending={isPending} icon={withIcon ? <Icon /> : null} onPress={onPress}>保存</Button>;
    const view = render(content(initiallyPending));
    const button = view.getByRole("button", { name: "保存" });
    const spinner = () => button.querySelector(".ui-button__spinner");
    if (!initiallyPending) {
      fireEvent.click(button);
      expect(onPress).toHaveBeenCalledTimes(1);
      onPress.mockClear();
      view.rerender(content(true));
    }
    expect(spinner()).toBeNull();
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(199));
    expect(spinner()).toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(spinner()).not.toBeNull();
    expect(button.hasAttribute("data-pending")).toBe(true);
    expect(button.querySelector(".ui-button__label")!.hasAttribute("data-faded")).toBe(!withIcon);
    view.rerender(content(false));
    act(() => vi.advanceTimersByTime(399));
    expect(spinner()).not.toBeNull();
    expect(button.hasAttribute("data-pending")).toBe(true);
    fireEvent.click(button);
    expect(onPress).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(button.hasAttribute("data-pending")).toBe(false);
    expect(button.querySelector(".ui-button__label")!.hasAttribute("data-faded")).toBe(false);
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("字符串首次变成 ReactNode 时从原文字宽度开始", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
      return { width: (this.textContent ?? "").length * 10 } as DOMRect;
    });
    const view = render(<Button>Original text</Button>);
    view.rerender(<Button><strong>Node</strong></Button>);
    expect(widthAnimations).toHaveBeenCalledWith(
      document.querySelector(".ui-button__label"),
      { width: [130, 40] },
      expect.anything(),
    );
    expect(document.querySelector(".ui-button__text strong")!.textContent).toBe("Node");
    expect(document.querySelector(".ui-text-morph")).toBeNull();
  });
});

describe("Button 的挂载耗时", () => {
  const N = 60;
  /** 挂载 N 个、重渲染一次、卸载；第一轮预热，取其余 5 轮里最快的一轮 */
  function time(make: (i: number) => ReactNode) {
    let best = Infinity;
    for (let r = 0; r < 6; r++) {
      const start = performance.now();
      const view = render(<div>{Array.from({ length: N }, (_, i) => make(i))}</div>);
      view.rerender(<div>{Array.from({ length: N }, (_, i) => make(i))}</div>);
      view.unmount();
      if (r > 0) best = Math.min(best, performance.now() - start);
    }
    return best;
  }

  it("静态按钮和 React Aria 原生 Button 同一个量级（单独跑约 1.5 倍；改动前约 4 倍）", () => {
    const base = time((i) => (
      <AriaButton key={i} className="ui-button">
        保存
      </AriaButton>
    ));
    const label = time((i) => <Button key={i}>保存</Button>);
    const icon = time((i) => <Button key={i} aria-label="复制" icon={<Icon />} />);
    console.info(`[button-perf] aria ${base.toFixed(1)}ms, label ${(label / base).toFixed(2)}x, icon ${(icon / base).toFixed(2)}x`);
    expect(label / base).toBeLessThan(3.5);
    expect(icon / base).toBeLessThan(3.5);
  });
});
