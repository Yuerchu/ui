import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { I18nProvider } from "react-aria-components";
import { AnimatedNumber } from "../src/components/animated-number/animated-number";
import * as tokens from "../src/lib/motion-tokens";

// jsdom 里 NumberFlow 的自定义元素不能更新：换成替身，只测我们这层（读屏文字、差值提示、传给它的参数）。
// 真实的滚动、弹簧时长和减弱动效在 e2e（animated-number.spec.ts）里测
const flowProps: Record<string, unknown>[] = [];
vi.mock("@number-flow/react", () => ({
  default: (props: Record<string, unknown>) => {
    flowProps.push(props);
    return <span data-flow aria-hidden={props["aria-hidden"] as "true"} />;
  },
}));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const hints = () => [...document.querySelectorAll<HTMLElement>(".ui-animated-number__change")];

describe("AnimatedNumber", () => {
  it("读屏读格式化后的完整数字（含前后缀），NumberFlow 本身对读屏隐藏", () => {
    render(
      <I18nProvider locale="zh-CN">
        <AnimatedNumber value={261700} format={{ style: "currency", currency: "CNY", maximumFractionDigits: 0 }} suffix="/月" />
      </I18nProvider>,
    );
    expect(screen.getByText("¥261,700/月")).toBeTruthy();
    expect(document.querySelector("[data-flow]")?.getAttribute("aria-hidden")).toBe("true");
    // 语言、减弱动效、时长都由我们传进去
    const last = flowProps.at(-1)!;
    expect(last.locales).toBe("zh-CN");
    expect(last.respectMotionPreference).toBe(false);
    expect(last.animated).toBe(true);
    expect((last.transformTiming as { easing: string }).easing).toMatch(/^linear\(/);
  });

  it("默认不显示差值；首次渲染也不算变化", () => {
    const { rerender } = render(<AnimatedNumber value={10} />);
    expect(hints()).toHaveLength(0);
    rerender(<AnimatedNumber value={12} />);
    expect(hints()).toHaveLength(0);
  });

  it("showChange：连续变化合并成一个累计值，停留 --dur-linger 后消失", async () => {
    const { rerender } = render(<AnimatedNumber value={100} showChange positiveIs="up" />);
    expect(hints()).toHaveLength(0);
    rerender(<AnimatedNumber value={118} showChange positiveIs="up" />);
    rerender(<AnimatedNumber value={136} showChange positiveIs="up" />);
    // 假计时器下进场动画不推进（行内 opacity 停在 0），只看内容
    const shown = hints();
    expect(shown.at(-1)!.textContent).toBe("+36");
    expect(shown.at(-1)!.dataset.tone).toBe("good");
    expect(shown.at(-1)!.getAttribute("aria-hidden")).toBe("true");
    await act(async () => {
      vi.advanceTimersByTime(tokens.duration.linger + 50);
    });
    // 停留时间到了：不再有新的提示（离开动画在 jsdom 里可能还挂着，但累计值已清空）
    rerender(<AnimatedNumber value={130} showChange positiveIs="up" />);
    expect(hints().at(-1)!.textContent).toBe("-6");
  });

  it("颜色按好坏：positiveIs=down 时涨了是坏事；涨了又跌回原值不显示", () => {
    const { rerender } = render(<AnimatedNumber value={14} showChange positiveIs="down" />);
    rerender(<AnimatedNumber value={17} showChange positiveIs="down" />);
    expect(hints().at(-1)!.dataset.tone).toBe("bad");
    rerender(<AnimatedNumber value={14} showChange positiveIs="down" />);
    expect(hints().filter((h) => h.textContent === "0" || h.textContent === "+0")).toHaveLength(0);
  });

  it("差值沿用数值格式并带正负号", () => {
    const { rerender } = render(<AnimatedNumber value={0.124} format={{ style: "percent", maximumFractionDigits: 1 }} showChange />);
    rerender(<AnimatedNumber value={0.152} format={{ style: "percent", maximumFractionDigits: 1 }} showChange />);
    expect(hints().at(-1)!.textContent).toBe("+2.8%");
    expect(hints().at(-1)!.dataset.tone).toBe("neutral");
  });
});

it("减弱动效（data-motion=reduced）：不让 NumberFlow 播动画", () => {
  document.documentElement.dataset.motion = "reduced";
  try {
    render(<AnimatedNumber value={1} />);
    expect(flowProps.at(-1)!.animated).toBe(false);
  } finally {
    delete document.documentElement.dataset.motion;
  }
});
