/*
 * ResizablePanels：分隔条的 role 和值；键盘调整（方向键 5%、Home / End、Enter 折叠和恢复、另一方向的键不管用）；
 * 限制在 min / max；受控；storageKey 记住大小。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ResizablePanels } from "../src/components/resizable-panels/resizable-panels";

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
});
