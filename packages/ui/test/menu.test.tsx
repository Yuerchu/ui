/*
 * Menu：触发按钮 + 弹层里的 menu，执行后关闭并把焦点还给按钮。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { Menu, MenuItem, MenuSeparator, MenuTrigger, SubmenuTrigger } from "../src/components/menu/menu";

afterEach(cleanup);

const Actions = (props: { onAction?: (key: unknown) => void }) => (
  <MenuTrigger>
    <Button variant="secondary">操作</Button>
    <Menu onAction={props.onAction}>
      <MenuItem id="rename">重命名</MenuItem>
      <SubmenuTrigger>
        <MenuItem id="export">导出为</MenuItem>
        <Menu>
          <MenuItem id="pdf">PDF</MenuItem>
        </Menu>
      </SubmenuTrigger>
      <MenuSeparator />
      <MenuItem id="delete" tone="danger" shortcut="⌫">
        删除
      </MenuItem>
    </Menu>
  </MenuTrigger>
);

const open = () => {
  const button = screen.getByRole("button", { name: "操作" });
  fireEvent.keyDown(button, { key: "Enter" });
  fireEvent.keyUp(button, { key: "Enter" });
  return button;
};

describe("Menu", () => {
  it("触发按钮带 aria-haspopup，打开后是 role=menu", () => {
    render(<Actions />);
    const button = open();
    expect(button.getAttribute("aria-haspopup")).toBe("true");
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["重命名", "导出为", "删除⌫"]);
  });

  // 焦点回到触发按钮：jsdom 里 React Aria 的焦点恢复不生效，在真实浏览器里验证
  it("执行后关闭", () => {
    let action: unknown;
    render(<Actions onAction={(k) => (action = k)} />);
    open();
    const item = screen.getByRole("menuitem", { name: "重命名" });
    act(() => item.focus());
    fireEvent.keyDown(item, { key: "Enter" });
    fireEvent.keyUp(item, { key: "Enter" });
    expect(action).toBe("rename");
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("→ 打开子菜单", () => {
    render(<Actions />);
    open();
    const item = screen.getByRole("menuitem", { name: "导出为" });
    expect(item.getAttribute("aria-haspopup")).toBe("menu");
    act(() => item.focus());
    fireEvent.keyDown(item, { key: "ArrowRight" });
    fireEvent.keyUp(item, { key: "ArrowRight" });
    expect(screen.getByRole("menuitem", { name: "PDF" })).toBeTruthy();
  });

  it("danger 项写 data-tone，快捷键用 kbd", () => {
    render(<Actions />);
    open();
    const del = screen.getByRole("menuitem", { name: /删除/ });
    expect(del.getAttribute("data-tone")).toBe("danger");
    expect(del.querySelector("kbd")?.textContent).toBe("⌫");
  });

  it("展开状态通过 axe 扫描", async () => {
    const { baseElement } = render(
      <main>
        <Actions />
      </main>,
    );
    open();
    let result: axe.AxeResults | undefined;
    await act(async () => {
      result = await axe.run(baseElement, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    });
    expect(result!.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  it("inline 不套弹层，方向键和 onAction 照常；value 跟名称一起读出", () => {
    const onAction = vi.fn();
    render(
      <Menu variant="inline" aria-label="操作面板" onAction={onAction}>
        <MenuItem id="effort" trailing="高">思考强度</MenuItem>
        <MenuItem id="rename">重命名</MenuItem>
      </Menu>,
    );
    expect(document.querySelector(".ui-menu__popover")).toBeNull();
    const effort = screen.getByRole("menuitem", { name: /思考强度/ });
    expect(effort.textContent).toContain("高");
    expect(effort.querySelector(".ui-menu-item__value")?.textContent).toBe("高");
    const rename = screen.getByRole("menuitem", { name: "重命名" });
    act(() => rename.focus());
    fireEvent.keyDown(rename, { key: "Enter" });
    fireEvent.keyUp(rename, { key: "Enter" });
    expect(onAction.mock.calls[0]?.[0]).toBe("rename");
  });
});
