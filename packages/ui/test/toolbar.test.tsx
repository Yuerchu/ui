import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { Toolbar, ToolbarGroup, ToolbarSeparator } from "../src/components/toolbar/toolbar";

afterEach(cleanup);

describe("Toolbar", () => {
  it("输出 role=toolbar、默认 inline/sm 与垂直分隔线，并支持方向键漫游焦点", () => {
    render(
      <Toolbar aria-label="编辑工具栏">
        <ToolbarGroup aria-label="基础">
          <Button>撤销</Button>
          <Button>重做</Button>
        </ToolbarGroup>
        <ToolbarSeparator />
        <Button>保存</Button>
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "编辑工具栏" });
    expect(toolbar.getAttribute("data-variant")).toBe("inline");
    expect(toolbar.getAttribute("data-size")).toBe("sm");
    expect(toolbar.getAttribute("aria-orientation")).toBe("horizontal");

    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("aria-orientation")).toBe("vertical");

    const undo = screen.getByRole("button", { name: "撤销" });
    const redo = screen.getByRole("button", { name: "重做" });
    const save = screen.getByRole("button", { name: "保存" });

    undo.focus();
    expect(document.activeElement).toBe(undo);
    fireEvent.keyDown(undo, { key: "ArrowRight" });
    expect(document.activeElement).toBe(redo);
    fireEvent.keyDown(redo, { key: "ArrowRight" });
    expect(document.activeElement).toBe(save);
    fireEvent.keyDown(save, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(redo);
  });

  it("纵向工具栏使用上下方向键并自动将分隔线切换为水平方向", () => {
    render(
      <Toolbar aria-label="侧边工具栏" orientation="vertical" variant="floating" size="md">
        <Button>选择</Button>
        <ToolbarSeparator />
        <Button>缩放</Button>
      </Toolbar>,
    );
    const toolbar = screen.getByRole("toolbar", { name: "侧边工具栏" });
    expect(toolbar.getAttribute("data-variant")).toBe("floating");
    expect(toolbar.getAttribute("data-size")).toBe("md");
    expect(toolbar.getAttribute("aria-orientation")).toBe("vertical");

    const sep = screen.getByRole("separator");
    expect(sep.getAttribute("data-orientation")).toBe("horizontal");

    const selectBtn = screen.getByRole("button", { name: "选择" });
    const zoomBtn = screen.getByRole("button", { name: "缩放" });
    selectBtn.focus();
    fireEvent.keyDown(selectBtn, { key: "ArrowDown" });
    expect(document.activeElement).toBe(zoomBtn);
  });
});
