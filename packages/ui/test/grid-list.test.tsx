/*
 * GridList：grid / row 角色、多选勾选框、单选、说明文字、空状态。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GridList, GridListItem } from "../src/components/grid-list/grid-list";
import { loading } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("GridList", () => {
  it("多选：每行有勾选框，点勾选框选中", () => {
    let selected: string[] = [];
    render(
      <GridList aria-label="文件" selectionMode="multiple" onSelectionChange={(s) => (selected = [...(s as Set<string>)])}>
        <GridListItem id="a" description="2.4 MB">
          季度报告.pdf
        </GridListItem>
        <GridListItem id="b">设计稿.fig</GridListItem>
      </GridList>,
    );
    expect(screen.getByRole("grid", { name: "文件" })).toBeTruthy();
    expect(screen.getAllByRole("row")).toHaveLength(2);
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(2);
    fireEvent.click(boxes[1]!);
    expect(selected).toEqual(["b"]);
    // React Aria 把 description 拼进行的名称（aria-labelledby），不是 aria-describedby
    expect(screen.getByRole("row", { name: /季度报告\.pdf.*2\.4 MB/ })).toBeTruthy();
  });

  it("单选：选中项有勾，没有勾选框", () => {
    const { container } = render(
      <GridList aria-label="负责人" selectionMode="single" defaultSelectedKeys={["su"]}>
        <GridListItem id="lu">陆川</GridListItem>
        <GridListItem id="su">苏晴</GridListItem>
      </GridList>,
    );
    expect(screen.queryAllByRole("checkbox")).toHaveLength(0);
    expect(container.querySelectorAll(".ui-grid-list-item__check")).toHaveLength(1);
  });

  it("没有数据时显示默认空状态", () => {
    render(
      <GridList aria-label="通知" items={[] as { id: string }[]}>
        {(item) => <GridListItem>{item.id}</GridListItem>}
      </GridList>,
    );
    expect(screen.getByText("暂无内容")).toBeTruthy();
  });
});

describe("GridList 拖动排序", () => {
  it("传入 onReorder 才渲染拖动手柄，且手柄具备读屏名称", () => {
    const { rerender } = render(
      <GridList aria-label="待办">
        <GridListItem id="a">设计</GridListItem>
      </GridList>,
    );
    expect(document.querySelector(".ui-grid-list-item__drag")).toBeNull();
    rerender(
      <GridList aria-label="待办" onReorder={() => {}}>
        <GridListItem id="a">设计</GridListItem>
        <GridListItem id="b">发布</GridListItem>
      </GridList>,
    );
    const handles = document.querySelectorAll(".ui-grid-list-item__drag");
    expect(handles).toHaveLength(2);
    expect(handles[0]!.getAttribute("aria-label")).toMatch(/设计/);
  });

});

describe("GridList 加载中", () => {
  it("isLoading：还没有项目时画占位（等待阶段看不见），列表 aria-busy，读屏读说明", () => {
    vi.useFakeTimers();
    try {
      const view = (isLoading: boolean) => (
        <GridList aria-label="文件" items={isLoading ? [] : [{ id: "a", name: "报告.pdf" }]} isLoading={isLoading} loadingItemCount={2} loadingLabel="正在加载文件">
          {(f) => <GridListItem>{f.name}</GridListItem>}
        </GridList>
      );
      const { container, rerender } = render(view(true));
      const grid = screen.getByRole("grid", { name: "文件" });
      expect(grid.getAttribute("aria-busy")).toBe("true");
      expect(screen.getByText("正在加载文件")).toBeTruthy();
      expect(container.querySelectorAll(".ui-grid-list__skeleton-item")).toHaveLength(2);
      expect(container.querySelector<HTMLElement>(".ui-grid-list__skeleton")!.dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(container.querySelector<HTMLElement>(".ui-grid-list__skeleton")!.dataset.waiting).toBeUndefined();
      rerender(view(false));
      expect(grid.getAttribute("aria-busy")).toBeNull();
      expect(screen.getByRole("row", { name: "报告.pdf" })).toBeTruthy();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("GridList 滑动操作", () => {
  const view = (onAction: (id: string) => void) => (
    <GridList aria-label="收件箱" items={[{ id: "1", subject: "下周发布计划" }]}>
      {(mail) => (
        <GridListItem
          textValue={mail.subject}
          swipeActions={{
            leading: [{ id: "read", label: "标为已读", keepsRow: true, onAction: () => onAction("read") }],
            trailing: [{ id: "delete", label: "删除", tone: "danger", onAction: () => onAction("delete") }],
          }}
        >
          {mail.subject}
        </GridListItem>
      )}
    </GridList>
  );

  it("平时不渲染滑出来的按钮；行末自动有“更多操作”菜单，菜单里是同样的操作", async () => {
    const calls: string[] = [];
    const { container } = render(view((id) => calls.push(id)));
    expect(container.querySelector(".ui-grid-list-swipe")).toBeNull();
    const more = screen.getByRole("button", { name: "下周发布计划 的更多操作" });
    fireEvent.keyDown(more, { key: "Enter" });
    fireEvent.keyUp(more, { key: "Enter" });
    const menu = await screen.findByRole("menu");
    const items = within(menu).getAllByRole("menuitem").map((i) => i.textContent);
    expect(items).toEqual(["标为已读", "删除"]);
    // 按文字找（这里按名称查询会触发 dom-accessibility-api 在弹层里的一个问题）
    const del = within(menu).getAllByRole("menuitem").find((i) => i.textContent === "删除")!;
    fireEvent.keyDown(del, { key: "Enter" });
    fireEvent.keyUp(del, { key: "Enter" });
    expect(calls).toEqual(["delete"]);
  });
});
