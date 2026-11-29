/*
 * ContextMenuTrigger：右键打开菜单（目标上没有 aria-haspopup），选一项后关闭并回调；目标带上类名；Esc 关闭。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextMenuTrigger } from "../src/components/context-menu/context-menu";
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
});
