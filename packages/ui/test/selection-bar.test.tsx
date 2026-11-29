/*
 * SelectionBar：受控数量和播报、中英文、多组实例、清空和批量操作后的焦点恢复，以及不抢外部焦点。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { SelectionBar } from "../src/components/selection-bar/selection-bar";
import { UIProvider } from "../src/lib/ui-provider";
import { announcements, lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

function view(count: number, locale = "zh-CN") {
  return (
    <UIProvider locale={locale}>
      <SelectionBar selectedCount={count} onClear={() => {}}>
        <Button size="sm">删除</Button>
      </SelectionBar>
    </UIProvider>
  );
}

describe("SelectionBar 数量和播报", () => {
  it("0 → 1 → 2 → 0；同数量和语言切换不重复播报，零选择仍保留根元素", () => {
    const { container, rerender } = render(view(0));
    expect(container.querySelector(".ui-selection-bar")).not.toBeNull();
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(announcements()).toEqual([]);

    rerender(view(1));
    expect(screen.getByRole("toolbar", { name: "批量操作" }).textContent).toContain("已选 1 项");
    expect(announcements()).toEqual(["已选 1 项"]);
    rerender(view(1));
    expect(announcements()).toEqual(["已选 1 项"]);

    rerender(view(1, "en-US"));
    expect(screen.getByRole("toolbar", { name: "Bulk actions" }).textContent).toContain("1 selected");
    expect(announcements()).toEqual(["已选 1 项"]);

    rerender(view(2, "en-US"));
    expect(lastAnnouncement()).toBe("2 selected");
    rerender(view(0, "en-US"));
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(lastAnnouncement()).toBe("Selection cleared");
    expect(announcements()).toEqual(["已选 1 项", "2 selected", "Selection cleared"]);
  });

  it("退场中的栏立即 inert、对读屏隐藏且不能接收指针", () => {
    const { container, rerender } = render(view(1));
    rerender(view(0));
    const surface = container.querySelector<HTMLElement>(".ui-selection-bar__surface");
    expect(surface).not.toBeNull();
    expect(surface!.hasAttribute("inert")).toBe(true);
    expect(surface!.getAttribute("aria-hidden")).toBe("true");
    expect(surface!.hasAttribute("data-exiting")).toBe(true);
  });

  it("中文归零播报已清除选择；使用方可覆盖工具栏名称", () => {
    const { rerender } = render(
      <SelectionBar selectedCount={1} onClear={() => {}} aria-label="文件操作">
        <Button size="sm">移动</Button>
      </SelectionBar>,
    );
    expect(screen.getByRole("toolbar", { name: "文件操作" })).toBeTruthy();
    rerender(
      <SelectionBar selectedCount={0} onClear={() => {}} aria-label="文件操作">
        <Button size="sm">移动</Button>
      </SelectionBar>,
    );
    expect(lastAnnouncement()).toBe("已清除选择");
  });
});

describe("SelectionBar 多组和焦点", () => {
  it("两组栏的数量和清空回调互不影响", () => {
    const clearFiles = vi.fn();
    const clearMembers = vi.fn();
    render(
      <>
        <SelectionBar selectedCount={2} onClear={clearFiles} aria-label="文件操作">
          <Button size="sm">移动</Button>
        </SelectionBar>
        <SelectionBar selectedCount={3} onClear={clearMembers} aria-label="成员操作">
          <Button size="sm">移除</Button>
        </SelectionBar>
      </>,
    );
    expect(screen.getByRole("toolbar", { name: "文件操作" }).textContent).toContain("已选 2 项");
    expect(screen.getByRole("toolbar", { name: "成员操作" }).textContent).toContain("已选 3 项");
    fireEvent.click(within(screen.getByRole("toolbar", { name: "文件操作" })).getByRole("button", { name: "清除选择" }));
    expect(clearFiles).toHaveBeenCalledTimes(1);
    expect(clearMembers).not.toHaveBeenCalled();
  });

  function FocusExample() {
    const [count, setCount] = useState(1);
    return (
      <>
        <div id="selection-focus-target" data-testid="collection" tabIndex={-1} />
        <SelectionBar
          selectedCount={count}
          onClear={() => setCount(0)}
          getFocusTarget={() => document.getElementById("selection-focus-target")}
        >
          <Button size="sm" onPress={() => setCount(0)}>
            删除
          </Button>
        </SelectionBar>
      </>
    );
  }

  it.each(["清除选择", "删除"])("焦点在%s上时，归零后回到集合", (name) => {
    render(<FocusExample />);
    const button = screen.getByRole("button", { name });
    button.focus();
    fireEvent.click(button);
    expect(document.activeElement).toBe(screen.getByTestId("collection"));
  });

  it("焦点已经在外部时归零不抢焦点", () => {
    const target = document.createElement("div");
    target.id = "selection-focus-target";
    target.tabIndex = -1;
    document.body.appendChild(target);
    const { rerender } = render(
      <>
        <button type="button">外部操作</button>
        <SelectionBar selectedCount={1} onClear={() => {}} getFocusTarget={() => document.getElementById("selection-focus-target")}>
          <Button size="sm">删除</Button>
        </SelectionBar>
      </>,
    );
    const outside = screen.getByRole("button", { name: "外部操作" });
    outside.focus();
    rerender(
      <>
        <button type="button">外部操作</button>
        <SelectionBar selectedCount={0} onClear={() => {}} getFocusTarget={() => document.getElementById("selection-focus-target")}>
          <Button size="sm">删除</Button>
        </SelectionBar>
      </>,
    );
    expect(document.activeElement).toBe(outside);
    target.remove();
  });
});
