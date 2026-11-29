import { act, cleanup, render, renderHook, screen } from "@testing-library/react";
import { spring as springGenerator } from "motion";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { currentMotionTokens, useMotionTokens } from "../src/lib/motion";
import * as tokens from "../src/lib/motion-tokens";
import { morphKeys, staggerDelays } from "../src/lib/text-morph";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  delete document.documentElement.dataset.motion;
});

describe("动效 token（lib/motion）", () => {
  it("标准模式：数值来自 motion-tokens.ts，时长换算成秒", () => {
    const m = currentMotionTokens();
    expect(m.reduced).toBe(false);
    expect(m.duration.fast).toBe(tokens.duration.fast / 1000);
    expect(m.spring).toMatchObject({ type: "spring", ...tokens.spring });
    expect(m.swapBlur).toBe(tokens.swapBlur);
  });

  it("弹簧不回弹：表示状态的东西落位时不冲过头", () => {
    const sample = springGenerator({ keyframes: [0, 1], ...tokens.spring });
    for (let t = 0; t <= 1000; t += 10) expect(sample.next(t).value).toBeLessThanOrEqual(1);
  });

  it("springGesture 和 spring 是同一条曲线，只是写成刚度 + 阻尼（能接住松手时的速度）", () => {
    const m = currentMotionTokens();
    const byTime = springGenerator({ keyframes: [0, 1], ...tokens.spring });
    const byPhysics = springGenerator({ keyframes: [0, 1], ...(m.springGesture as object) });
    for (const t of [50, 120, 200, 350, 600]) expect(byPhysics.next(t).value).toBeCloseTo(byTime.next(t).value, 4);
    // 有初速度时，刚度 + 阻尼的写法会用上它；时间定义的写法会丢掉
    const flung = springGenerator({ keyframes: [0, 1], velocity: 4000, ...(m.springGesture as object) });
    const dropped = springGenerator({ keyframes: [0, 1], velocity: 4000, ...tokens.spring });
    expect(flung.next(30).value).toBeGreaterThan(dropped.next(30).value);
  });

  it("data-motion=reduced：位移、模糊、弹簧归零，短的透明度过渡保留", () => {
    document.documentElement.dataset.motion = "reduced";
    const m = currentMotionTokens();
    expect(m.reduced).toBe(true);
    expect(m.spring).toEqual({ duration: 0 });
    expect(m.springGesture).toEqual({ duration: 0 });
    expect(m.duration.standard).toBe(0);
    expect(m.duration.fast).toBe(tokens.duration.fast / 1000);
    expect([m.swapBlur, m.swapDistance, m.swapScale, m.pressScale]).toEqual([0, 0, 1, 1]);
  });

  it("切换动效设置时，用到 token 的组件重新渲染", async () => {
    const { result } = renderHook(() => useMotionTokens());
    expect(result.current.reduced).toBe(false);
    await act(async () => {
      document.documentElement.dataset.motion = "reduced";
      // MutationObserver 的回调是微任务
      await Promise.resolve();
    });
    expect(result.current.reduced).toBe(true);
    await act(async () => {
      document.documentElement.dataset.motion = "standard";
      await Promise.resolve();
    });
    expect(result.current.reduced).toBe(false);
  });
});

describe("Button 写 href", () => {
  it("渲染成链接，外观类名和 data 属性和按钮一样", () => {
    render(
      <Button href="/install" variant="secondary" size="lg">
        开始使用
      </Button>,
    );
    const link = screen.getByRole("link", { name: "开始使用" });
    expect(link.getAttribute("href")).toBe("/install");
    expect(link.classList.contains("ui-button")).toBe(true);
    expect([link.dataset.variant, link.dataset.size]).toEqual(["secondary", "lg"]);
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Button 的内容替换", () => {
  it("换文字时按钮名称立即是新文字；逐字动画的那份对读屏隐藏", () => {
    const { rerender } = render(<Button>复制链接</Button>);
    rerender(<Button>已复制</Button>);
    const button = screen.getByRole("button", { name: "已复制" });
    const morph = button.querySelector(".ui-text-morph")!;
    expect(morph.getAttribute("aria-hidden")).toBe("true");
    // 离开动画还没播完：链、接还在，复、制留下，已是新进来的
    expect([...morph.children].map((c) => (c as HTMLElement).dataset.char).sort()).toEqual(["制", "复", "已", "接", "链"].sort());
    // 字画在 CSS 生成内容里：textContent 只有一份新文字
    expect(button.textContent).toBe("已复制");
  });

  it("等待中：有左侧图标时图标换成加载图标，名称不变", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <Button icon={<svg aria-hidden="true" data-testid="copy" />} variant="secondary">
        复制
      </Button>,
    );
    rerender(
      <Button icon={<svg aria-hidden="true" data-testid="copy" />} variant="secondary" isPending>
        复制
      </Button>,
    );
    const button = screen.getByRole("button", { name: "复制" });
    act(() => vi.advanceTimersByTime(tokens.loading.showDelay));
    expect(button.querySelector(".ui-button__spinner")).not.toBeNull();
  });

  it("等待的时机：很快完成时不出现加载图标；出现后至少停留 minVisible，期间仍拦截点击", () => {
    vi.useFakeTimers();
    const view = (isPending: boolean) => (
      <Button icon={<svg aria-hidden="true" data-testid="copy" />} isPending={isPending}>
        复制
      </Button>
    );
    const { rerender } = render(view(true));
    const button = screen.getByRole("button", { name: "复制" });
    expect(button.hasAttribute("data-pending")).toBe(true);
    act(() => vi.advanceTimersByTime(tokens.loading.showDelay - 50));
    rerender(view(false));
    act(() => vi.advanceTimersByTime(0));
    expect(button.querySelector(".ui-button__spinner")).toBeNull();
    expect(button.hasAttribute("data-pending")).toBe(false);

    rerender(view(true));
    act(() => vi.advanceTimersByTime(tokens.loading.showDelay));
    expect(button.querySelector(".ui-button__spinner")).not.toBeNull();
    rerender(view(false));
    expect(button.hasAttribute("data-pending")).toBe(true);
    act(() => vi.advanceTimersByTime(tokens.loading.minVisible));
    expect(button.hasAttribute("data-pending")).toBe(false);
  });

  it("首次渲染不播进场动画（没有起始的透明度和模糊）", () => {
    render(<Button>保存</Button>);
    const text = screen.getByRole("button").querySelector<HTMLElement>(".ui-button__text")!;
    expect(text.style.opacity).not.toBe("0");
    expect(text.style.filter).not.toContain("blur(4px)");
  });
});

describe("逐字增量的 key（morphKeys）", () => {
  const keysOf = (from: string, to: string) => {
    const before = morphKeys([], from, 0);
    const after = morphKeys(before, to, 1);
    const kept = after.filter((c) => before.some((b) => b.key === c.key)).map((c) => c.char).join("");
    const added = after.filter((c) => !before.some((b) => b.key === c.key)).map((c) => c.char).join("");
    const removed = before.filter((b) => !after.some((c) => c.key === b.key)).map((b) => b.char).join("");
    return { kept, added, removed };
  };

  it("复制链接 → 已复制：复制留下，链接离开，已进来", () => {
    expect(keysOf("复制链接", "已复制")).toEqual({ kept: "复制", added: "已", removed: "链接" });
  });

  it("已复制 → 复制链接：反过来", () => {
    expect(keysOf("已复制", "复制链接")).toEqual({ kept: "复制", added: "链接", removed: "已" });
  });

  it("保存修改 → 已保存；完全不同的文字整段替换", () => {
    expect(keysOf("保存修改", "已保存")).toEqual({ kept: "保存", added: "已", removed: "修改" });
    expect(keysOf("导出", "删除")).toEqual({ kept: "", added: "删除", removed: "导出" });
  });

  it("重复的字只配一次；emoji 不会被拆开；新 key 不和旧 key 重复", () => {
    expect(keysOf("哈哈", "哈")).toEqual({ kept: "哈", added: "", removed: "哈" });
    expect(morphKeys([], "👍🏽好", 0).map((c) => c.char)).toEqual(["👍🏽", "好"]);
    const a = morphKeys([], "ab", 0);
    const b = morphKeys(a, "ba", 1);
    expect(new Set([...a, ...b].map((c) => c.key)).size).toBe(3);
  });

  it("新出现的字按阅读顺序错开，留下的字不等，总时长有上限；减弱模式下一起出现", () => {
    const m = currentMotionTokens();
    const before = morphKeys([], "复制链接", 0);
    const after = morphKeys(before, "已复制好的链接", 1);
    const delays = staggerDelays(after, 1, m);
    // 已、好、的 是新字（按阅读顺序 0、1、2 个间隔）；复、制、链、接 留下
    expect(after.map((c) => c.char).join("")).toBe("已复制好的链接");
    expect(delays).toEqual([0, 0, 0, m.stagger.char, 2 * m.stagger.char, 0, 0]);
    const long = morphKeys([], "x".repeat(100), 1);
    expect(Math.max(...staggerDelays(long, 1, m))).toBe(m.staggerMax);
    document.documentElement.dataset.motion = "reduced";
    expect(staggerDelays(after, 1, currentMotionTokens()).every((d) => d === 0)).toBe(true);
  });
});
