/*
 * Tree：treegrid、展开 / 折叠、层级缩进变量、多选勾选框、空状态。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tree, TreeItem } from "../src/components/tree/tree";

afterEach(cleanup);

describe("Tree", () => {
  it("展开 / 折叠；层级写在 --ui-tree-level 上", () => {
    render(
      <Tree aria-label="文件">
        <TreeItem id="src" label="src">
          <TreeItem id="a" label="a.ts" />
        </TreeItem>
        <TreeItem id="b" label="b.ts" />
      </Tree>,
    );
    expect(screen.getByRole("treegrid", { name: "文件" })).toBeTruthy();
    expect(screen.queryByRole("row", { name: "a.ts" })).toBeNull();
    const src = screen.getByRole("row", { name: "src" });
    expect(src.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(src.querySelector(".ui-tree-item__chevron")!);
    expect(src.getAttribute("aria-expanded")).toBe("true");
    const child = screen.getByRole("row", { name: "a.ts" });
    expect(child.getAttribute("aria-level")).toBe("2");
    expect(child.style.getPropertyValue("--ui-tree-level")).toBe("2");
  });

  it("多选：每行有勾选框", () => {
    let selected: string[] = [];
    render(
      <Tree aria-label="成员" selectionMode="multiple" onSelectionChange={(s) => (selected = [...(s as Set<string>)])}>
        <TreeItem id="x" label="周文博" />
        <TreeItem id="y" label="郑敏" />
      </Tree>,
    );
    fireEvent.click(screen.getAllByRole("checkbox")[1]!);
    expect(selected).toEqual(["y"]);
  });

  it("没有数据时显示默认空状态", () => {
    render(
      <Tree aria-label="空" items={[] as { id: string }[]}>
        {(item) => <TreeItem label={item.id} />}
      </Tree>,
    );
    expect(screen.getByText("暂无内容")).toBeTruthy();
  });
});
