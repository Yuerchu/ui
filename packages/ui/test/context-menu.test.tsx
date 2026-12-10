/*
 * ContextMenuTrigger：右键打开菜单（目标上没有 aria-haspopup），选一项后关闭并回调；目标带上类名；Esc 关闭。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenuTrigger, useNativeContextMenuGuard } from "../src/components/context-menu/context-menu";
import { Menu, MenuItem } from "../src/components/menu/menu";

afterEach(cleanup);

const Example = ({ onAction }: { onAction?: (k: unknown) => void }) => (
  <ContextMenuTrigger>
    <div tabIndex={0} className="card">
      季度报告.pdf
    </div>
    <Menu aria-label="文件操作" onAction={onAction}>
      <MenuItem id="rename">重命名</MenuItem>
      <MenuItem id="delete">删除</MenuItem>
    </Menu>
  </ContextMenuTrigger>
);

describe("ContextMenuTrigger", () => {
  it("右键打开菜单；目标没有 aria-haspopup，保留原来的类名并加上自己的", () => {
    render(<Example />);
    const target = screen.getByText("季度报告.pdf");
    expect(target.hasAttribute("aria-haspopup")).toBe(false);
    expect(target.className).toBe("card ui-context-menu-target");
    fireEvent.contextMenu(target, { clientX: 20, clientY: 20 });
    // 菜单的名称来自目标（React Aria 用 aria-labelledby 指向目标，Menu 上的 aria-label 不生效）
    expect(screen.getByRole("menu", { name: "季度报告.pdf" })).toBeTruthy();
  });

  it("选一项：回调并关闭", () => {
    const onAction = vi.fn();
    render(<Example onAction={onAction} />);
    fireEvent.contextMenu(screen.getByText("季度报告.pdf"));
    const item = screen.getByRole("menuitem", { name: "删除" });
    act(() => item.focus());
    fireEvent.keyDown(item, { key: "Enter" });
    fireEvent.keyUp(item, { key: "Enter" });
    expect(onAction.mock.calls[0]?.[0]).toBe("delete");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("render 形态：不给容器强加 tabIndex，透传其他事件，支持调用方 preventDefault 否决打开", () => {
    const onPointerDown = vi.fn();
    const onAction = vi.fn();
    let veto = true;
    render(
      <ContextMenuTrigger
        render={(props) => (
          <div
            {...props}
            data-testid="msg-box"
            onPointerDown={onPointerDown}
            onContextMenu={(e) => {
              if (veto) {
                e.preventDefault();
                return;
              }
              props.onContextMenu(e);
            }}
          >
            巡检消息正文
          </div>
        )}
      >
        <Menu aria-label="消息操作" onAction={onAction}>
          <MenuItem id="copy">复制文字</MenuItem>
        </Menu>
      </ContextMenuTrigger>,
    );

    const box = screen.getByTestId("msg-box");
    expect(box.hasAttribute("tabindex")).toBe(false);
    expect(box.hasAttribute("data-context-menu-trigger")).toBe(true);

    // 透传 onPointerDown
    fireEvent.pointerDown(box);
    expect(onPointerDown).toHaveBeenCalledTimes(1);

    // 调用方否决：不打开菜单
    fireEvent.contextMenu(box, { clientX: 40, clientY: 60 });
    expect(screen.queryByRole("menu")).toBeNull();

    // 允许打开：菜单出现并按 aria-label 命名
    veto = false;
    fireEvent.contextMenu(box, { clientX: 40, clientY: 60 });
    expect(screen.getByRole("menu", { name: "消息操作" })).toBeTruthy();
  });

  it("touchBehavior=\"native\"：粗指针设备下不接管右键/长按，让给原生菜单", () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === "(pointer: coarse)",
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
      onchange: null,
    }));

    try {
      render(
        <ContextMenuTrigger
          touchBehavior="native"
          render={(props) => (
            <div {...props} data-testid="touch-box">
              可长按选词区域
            </div>
          )}
        >
          <Menu aria-label="操作">
            <MenuItem id="copy">复制</MenuItem>
          </Menu>
        </ContextMenuTrigger>,
      );

      const box = screen.getByTestId("touch-box");
      expect(box.getAttribute("data-touch-behavior")).toBe("native");
      const ev = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 10, clientY: 10 });
      box.dispatchEvent(ev);
      expect(ev.defaultPrevented).toBe(false);
      expect(screen.queryByRole("menu")).toBeNull();
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it("useNativeContextMenuGuard：空白处阻止原生右键菜单，输入框与标记区域放行", () => {
    function App() {
      useNativeContextMenuGuard();
      return (
        <div>
          <div data-testid="blank">空白区</div>
          <textarea data-testid="editor" defaultValue="文本" />
          <div data-testid="native" data-native-context-menu="">
            允许原生
          </div>
        </div>
      );
    }
    render(<App />);

    const blankEv = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    screen.getByTestId("blank").dispatchEvent(blankEv);
    expect(blankEv.defaultPrevented).toBe(true);

    const editorEv = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    screen.getByTestId("editor").dispatchEvent(editorEv);
    expect(editorEv.defaultPrevented).toBe(false);

    const nativeEv = new MouseEvent("contextmenu", { bubbles: true, cancelable: true });
    screen.getByTestId("native").dispatchEvent(nativeEv);
    expect(nativeEv.defaultPrevented).toBe(false);
  });
});
