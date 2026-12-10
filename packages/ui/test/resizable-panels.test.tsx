/*
 * ResizablePanels：分隔条的 role 和值；键盘调整（方向键 5%、Home / End、Enter 折叠和恢复、另一方向的键不管用）；
 * 限制在 min / max；受控；storageKey 记住大小。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResizablePanels } from "../src/components/resizable-panels/resizable-panels";
import { buildBendHandlePath, computeStrainTremor, rubberClamp, rubberOverdragRatio } from "../src/components/resizable-panels/resize-grip";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const key = (el: HTMLElement, k: string) => {
  fireEvent.keyDown(el, { key: k });
  fireEvent.keyUp(el, { key: k });
};

const Panels = (props: Partial<Parameters<typeof ResizablePanels>[0]>) => (
  <ResizablePanels aria-label="调整列表宽度" defaultSize={40} {...props}>
    <div>左</div>
    <div>右</div>
  </ResizablePanels>
);

describe("ResizablePanels", () => {
  it("分隔条：role、方向、值、指向第一块", () => {
    render(<Panels />);
    const sep = screen.getByRole("separator", { name: "调整列表宽度" });
    expect(sep.getAttribute("aria-orientation")).toBe("vertical");
    expect(sep.getAttribute("aria-valuenow")).toBe("40");
    expect(document.getElementById(sep.getAttribute("aria-controls")!)?.textContent).toBe("左");
  });

  it("键盘：→ 加 5%，← 减 5%，↑↓ 不管用；Home / End；Enter 折叠再恢复", () => {
    render(<Panels />);
    const sep = screen.getByRole("separator");
    act(() => sep.focus());
    key(sep, "ArrowRight");
    expect(sep.getAttribute("aria-valuenow")).toBe("45");
    key(sep, "ArrowLeft");
    key(sep, "ArrowLeft");
    expect(sep.getAttribute("aria-valuenow")).toBe("35");
    key(sep, "ArrowUp");
    expect(sep.getAttribute("aria-valuenow")).toBe("35");
    key(sep, "End");
    expect(sep.getAttribute("aria-valuenow")).toBe("85");
    key(sep, "Home");
    expect(sep.getAttribute("aria-valuenow")).toBe("15");
    key(sep, "End");
    key(sep, "Enter");
    expect(sep.getAttribute("aria-valuenow")).toBe("15");
    key(sep, "Enter");
    expect(sep.getAttribute("aria-valuenow")).toBe("85");
  });

  it("上下分栏用 ↑↓", () => {
    render(<Panels orientation="vertical" />);
    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("horizontal");
    act(() => sep.focus());
    key(sep, "ArrowDown");
    expect(sep.getAttribute("aria-valuenow")).toBe("45");
  });

  it("受控：只回调，值由外面决定", () => {
    const onSizeChange = vi.fn();
    render(<Panels size={50} onSizeChange={onSizeChange} />);
    const sep = screen.getByRole("separator");
    act(() => sep.focus());
    key(sep, "ArrowRight");
    expect(onSizeChange).toHaveBeenCalledWith(55);
    expect(sep.getAttribute("aria-valuenow")).toBe("50");
  });

  it("storageKey：记住大小，下次打开读回来", () => {
    const { unmount } = render(<Panels storageKey="t" />);
    const sep = screen.getByRole("separator");
    act(() => sep.focus());
    key(sep, "ArrowRight");
    unmount();
    render(<Panels storageKey="t" />);
    expect(screen.getByRole("separator").getAttribute("aria-valuenow")).toBe("45");
  });

  it("minSize / maxSize 支持 px、rem 与负值反向保留，并在容器缩放时重算边界", () => {
    let roCallback: ResizeObserverCallback | null = null;
    const OrigRO = globalThis.ResizeObserver;
    class MockRO {
      constructor(cb: ResizeObserverCallback) {
        roCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = MockRO as unknown as typeof ResizeObserver;

    try {
      const { container } = render(<Panels defaultSize={20} minSize="240px" maxSize="-200px" />);
      const root = container.firstElementChild as HTMLElement;
      Object.defineProperty(root, "clientWidth", { configurable: true, value: 1000 });
      act(() => {
        roCallback?.([{ contentRect: { width: 1000, height: 300 } } as ResizeObserverEntry], {} as ResizeObserver);
      });

      const sep = screen.getByRole("separator");
      // 1000px 下 240px = 24%，-200px = 80%；defaultSize=20 被抬到 24%
      expect(sep.getAttribute("aria-valuemin")).toBe("24");
      expect(sep.getAttribute("aria-valuemax")).toBe("80");
      expect(sep.getAttribute("aria-valuenow")).toBe("24");
      expect(root.style.gridTemplateColumns).toContain("clamp(min(240px, 100%),");
      expect(root.style.gridTemplateColumns).toContain("max(0px, calc(100% - 200px))");

      // 容器缩小到 500px：240px = 48%，-200px = 60%，当前值自动不低于 48%
      Object.defineProperty(root, "clientWidth", { configurable: true, value: 500 });
      act(() => {
        roCallback?.([{ contentRect: { width: 500, height: 300 } } as ResizeObserverEntry], {} as ResizeObserver);
      });
      expect(sep.getAttribute("aria-valuemin")).toBe("48");
      expect(sep.getAttribute("aria-valuemax")).toBe("60");
      expect(sep.getAttribute("aria-valuenow")).toBe("48");

      // 键盘 End 跳至最大值 60%，Home 回到最小值 48%
      act(() => sep.focus());
      key(sep, "End");
      expect(sep.getAttribute("aria-valuenow")).toBe("60");
      key(sep, "Home");
      expect(sep.getAttribute("aria-valuenow")).toBe("48");
    } finally {
      globalThis.ResizeObserver = OrigRO;
    }
  });

  it("minSize / maxSize 支持 rem（按根字号换算）", () => {
    let roCallback: ResizeObserverCallback | null = null;
    const OrigRO = globalThis.ResizeObserver;
    const prevFontSize = document.documentElement.style.fontSize;
    document.documentElement.style.fontSize = "16px";
    class MockRO {
      constructor(cb: ResizeObserverCallback) {
        roCallback = cb;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }
    globalThis.ResizeObserver = MockRO as unknown as typeof ResizeObserver;

    try {
      render(<Panels defaultSize={10} minSize="15rem" maxSize="30rem" />);
      act(() => {
        roCallback?.([{ contentRect: { width: 800, height: 300 } } as ResizeObserverEntry], {} as ResizeObserver);
      });
      const sep = screen.getByRole("separator");
      // 15rem = 240px = 30%，30rem = 480px = 60%
      expect(sep.getAttribute("aria-valuemin")).toBe("30");
      expect(sep.getAttribute("aria-valuemax")).toBe("60");
      expect(sep.getAttribute("aria-valuenow")).toBe("30");
    } finally {
      document.documentElement.style.fontSize = prevFontSize;
      globalThis.ResizeObserver = OrigRO;
    }
  });

  it("rubberClamp：范围内 1:1 跟手，越界按指数阻尼收敛在 18px 内", () => {
    expect(rubberClamp(260, 200, 400)).toBe(260);
    expect(rubberClamp(200, 200, 400)).toBe(200);
    // 越界 36px 时：18 * (1 - e^-1) ≈ 11.378
    expect(rubberClamp(164, 200, 400)).toBeCloseTo(200 - 18 * (1 - Math.exp(-1)), 4);
    expect(rubberClamp(436, 200, 400)).toBeCloseTo(400 + 18 * (1 - Math.exp(-1)), 4);
    // 极大越界收敛到 ±18px
    expect(rubberClamp(2000, 200, 400)).toBeCloseTo(418, 3);
    expect(rubberOverdragRatio(0)).toBe(0);
    expect(rubberOverdragRatio(-36)).toBeCloseTo(-(1 - Math.exp(-1)), 4);
  });

  it("buildBendHandlePath：生成二次贝塞尔曲线路径并随 bend 偏移控制点", () => {
    expect(buildBendHandlePath(22, 0)).toBe("M 22 14 Q 22.00 44 22 74");
    expect(buildBendHandlePath(22, -10)).toBe("M 22 14 Q 8.00 44 22 74");
    expect(buildBendHandlePath(22, 10, 40, 30)).toBe("M 22 10 Q 36.00 30 22 50");
  });

  it("computeStrainTremor：前 280ms 保持静止，之后按强度渐入且受振幅上限约束", () => {
    expect(computeStrainTremor(0, 1)).toBe(0);
    expect(computeStrainTremor(280, 1)).toBe(0);
    expect(computeStrainTremor(600, 0)).toBe(0);
    const samples = Array.from({ length: 40 }, (_, i) => computeStrainTremor(400 + i * 25, 1, 1.6));
    const maxAbs = Math.max(...samples.map(Math.abs));
    expect(maxAbs).toBeGreaterThan(0.4);
    expect(maxAbs).toBeLessThanOrEqual(1.6);
  });
});
