/*
 * DataTable：排序（中文、数字、空值在最后、排序后回到第一页）、跨页选择（全选只管当前页、翻页后保留）、使用方排序。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { Key } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DataTable } from "../src/components/data-table/data-table";
import { loading } from "../src/lib/motion-tokens";
import { announcements, lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

interface File {
  id: string;
  name: string;
  size?: number;
}
const FILES: File[] = [
  { id: "a", name: "文件10", size: 30 },
  { id: "b", name: "文件2", size: 10 },
  { id: "c", name: "报告", size: undefined },
  { id: "d", name: "文件1", size: 20 },
];
const columns = [
  { id: "name", header: "名称", isRowHeader: true, sortValue: (f: File) => f.name },
  { id: "size", header: "大小", align: "end" as const, sortValue: (f: File) => f.size },
];
const firstColumn = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((r) => within(r).getByRole("rowheader").textContent);

describe("DataTable 排序", () => {
  it("中文按拼音、数字按大小（文件2 在 文件10 前面）", () => {
    render(<DataTable aria-label="文件" columns={columns} rows={FILES} defaultSortDescriptor={{ column: "name", direction: "ascending" }} />);
    expect(firstColumn()).toEqual(["报告", "文件1", "文件2", "文件10"]);
  });

  it("空值不论方向都在最后", () => {
    render(<DataTable aria-label="文件" columns={columns} rows={FILES} defaultSortDescriptor={{ column: "size", direction: "descending" }} />);
    expect(firstColumn()).toEqual(["文件10", "文件1", "文件2", "报告"]);
  });

  it("写了 onSortChange 时由使用方排序：rows 原样显示", () => {
    let asked: unknown;
    render(<DataTable aria-label="文件" columns={columns} rows={FILES} sortDescriptor={{ column: "name", direction: "ascending" }} onSortChange={(d) => (asked = d)} />);
    expect(firstColumn()).toEqual(["文件10", "文件2", "报告", "文件1"]);
    fireEvent.click(screen.getByRole("columnheader", { name: /名称/ }));
    expect(asked).toEqual({ column: "name", direction: "descending" });
  });
});

describe("DataTable 分页和选择", () => {
  const MANY = Array.from({ length: 25 }, (_, i) => ({ id: `r${i + 1}`, name: `第 ${i + 1} 行` }));
  const cols = [{ id: "name", header: "名称", isRowHeader: true, sortValue: (r: { name: string }) => r.name }];

  it("每页 10 行；排序后回到第一页", () => {
    render(<DataTable aria-label="行" columns={cols} rows={MANY} pageSize={10} />);
    expect(screen.getAllByRole("row")).toHaveLength(11);
    fireEvent.click(screen.getByRole("button", { name: "第 3 页" }));
    expect(firstColumn()).toEqual(["第 21 行", "第 22 行", "第 23 行", "第 24 行", "第 25 行"]);
    fireEvent.click(screen.getByRole("columnheader", { name: /名称/ }));
    expect(screen.getByRole("button", { name: "第 1 页" }).getAttribute("aria-current")).toBe("page");
  });

  it("全选只管当前页；翻页后之前选中的保留；清空只清当前页", () => {
    let last = new Set<Key>();
    render(<DataTable aria-label="行" columns={cols} rows={MANY} pageSize={10} selectionMode="multiple" onSelectionChange={(k) => (last = k)} />);
    const selectAll = () => within(screen.getAllByRole("row")[0]!).getByRole("checkbox");
    fireEvent.click(selectAll());
    expect(last.size).toBe(10);
    fireEvent.click(screen.getByRole("button", { name: "第 2 页" }));
    fireEvent.click(within(screen.getAllByRole("row")[1]!).getByRole("checkbox"));
    expect(last.size).toBe(11);
    expect(screen.getByText(/已选 11 项/)).toBeTruthy();
    // 第 2 页全选再清空：第 1 页的 10 个还在
    fireEvent.click(selectAll());
    fireEvent.click(selectAll());
    expect(last.size).toBe(10);
    fireEvent.click(screen.getByRole("button", { name: "第 1 页" }));
    expect(screen.getAllByRole("row").slice(1).every((r) => r.getAttribute("aria-selected") === "true")).toBe(true);
  });
});

describe("DataTable 加载、出错、批量操作", () => {
  afterEach(resetAnnouncements);
  const ROWS = [
    { id: "a", name: "甲" },
    { id: "b", name: "乙" },
    { id: "c", name: "丙" },
  ];
  const cols = [{ id: "name", header: "名称", isRowHeader: true }];

  it("还没有数据时 isLoading 显示骨架和“正在加载”，不显示“没有数据”；表格 aria-busy", () => {
    render(<DataTable aria-label="行" columns={cols} rows={[]} isLoading />);
    const grid = screen.getByRole("grid");
    expect(grid.closest(".ui-data-table")?.getAttribute("aria-busy")).toBe("true");
    expect(grid.textContent).toContain("正在加载");
    expect(grid.textContent).not.toContain("没有数据");
    expect(grid.querySelectorAll(".ui-skeleton").length).toBeGreaterThan(0);
  });

  it("骨架的时机：等待阶段占住位置但看不见，过了延迟才出现", () => {
    vi.useFakeTimers();
    try {
      const { container } = render(<DataTable aria-label="行" columns={cols} rows={[]} isLoading />);
      const skeleton = () => container.querySelector<HTMLElement>(".ui-data-table__skeleton")!;
      expect(skeleton().dataset.waiting).toBe("true");
      act(() => vi.advanceTimersByTime(loading.showDelay));
      expect(skeleton().dataset.waiting).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it("已有数据时 isLoading 保留数据，底部显示正在加载", () => {
    render(<DataTable aria-label="行" columns={cols} rows={ROWS} isLoading />);
    expect(screen.getAllByRole("row")).toHaveLength(4);
    expect(screen.getByText(/正在加载 · 共 3 条/)).toBeTruthy();
  });

  it("出错时不显示数据，读出错误，点重试调用 onRetry", () => {
    let retried = 0;
    render(<DataTable aria-label="行" columns={cols} rows={ROWS} error="加载失败" onRetry={() => retried++} />);
    expect(screen.queryByText("甲")).toBeNull();
    expect(screen.getByRole("grid").textContent).toContain("加载失败");
    expect(lastAnnouncement("assertive")).toBe("加载失败");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });

  it("删掉的行不再算选中", () => {
    const { rerender } = render(
      <DataTable aria-label="行" columns={cols} rows={ROWS} selectionMode="multiple" defaultSelectedKeys={["a", "b"]} />,
    );
    expect(screen.getByText(/已选 2 项/)).toBeTruthy();
    rerender(<DataTable aria-label="行" columns={cols} rows={ROWS.slice(1)} selectionMode="multiple" defaultSelectedKeys={["a", "b"]} />);
    expect(screen.getByText(/已选 1 项/)).toBeTruthy();
  });

  it("批量操作栏：选中后出现，拿到选中的行；清除选择后消失，焦点回到表格", () => {
    let got: string[] = [];
    render(
      <DataTable
        aria-label="行"
        columns={cols}
        rows={ROWS}
        selectionMode="multiple"
        bulkActions={(rows) => <button onClick={() => (got = rows.map((r) => r.name))}>删除</button>}
      />,
    );
    expect(screen.queryByRole("toolbar")).toBeNull();
    fireEvent.click(within(screen.getAllByRole("row")[1]!).getByRole("checkbox"));
    fireEvent.click(within(screen.getAllByRole("row")[3]!).getByRole("checkbox"));
    const bar = screen.getByRole("toolbar", { name: "批量操作" });
    expect(bar.textContent).toContain("已选 2 项");
    expect(lastAnnouncement()).toBe("已选 2 项");
    // 数量只在操作栏里显示一次
    expect(screen.queryByText(/已选 2 项 ·/)).toBeNull();
    fireEvent.click(within(bar).getByRole("button", { name: "删除" }));
    expect(got).toEqual(["甲", "丙"]);
    fireEvent.click(within(bar).getByRole("button", { name: "清除选择" }));
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.getAllByRole("row").slice(1).some((r) => r.getAttribute("aria-selected") === "true")).toBe(false);
    expect(screen.getByRole("grid").contains(document.activeElement)).toBe(true);
    expect(lastAnnouncement()).toBe("已清除选择");
    expect(announcements()).toEqual(["已选 1 项", "已选 2 项", "已清除选择"]);
  });

  it("maxHeight：容器纵向滚动，表头固定", () => {
    render(<DataTable aria-label="行" columns={cols} rows={ROWS} maxHeight={200} />);
    const container = screen.getByRole("grid").parentElement!;
    expect(container.style.maxHeight).toBe("200px");
    expect(container.hasAttribute("data-sticky-header")).toBe(true);
  });
});

describe("DataTable 可调列宽", () => {
  it("每列表头有调整手柄（勾选框列和 allowsResizing: false 的列没有），表头带快捷键", () => {
    render(
      <DataTable
        aria-label="文件"
        columns={[columns[0]!, { ...columns[1]!, allowsResizing: false }]}
        rows={FILES}
        selectionMode="multiple"
        allowsColumnResizing
      />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers.map((h) => h.querySelector(".ui-table__resizer") != null)).toEqual([false, true, false]);
    expect(within(headers[1]!).getByRole("slider", { name: /调整列宽/ })).toBeTruthy();
    expect(headers[1]!.getAttribute("aria-keyshortcuts")).toBe("Alt+ArrowLeft Alt+ArrowRight");
  });

  it("不写 allowsColumnResizing 时没有手柄", () => {
    render(<DataTable aria-label="文件" columns={columns} rows={FILES} />);
    expect(document.querySelector(".ui-table__resizer")).toBeNull();
  });

  it("键盘 Alt + → 进入调整，焦点移到手柄", async () => {
    render(<DataTable aria-label="文件" columns={columns} rows={FILES} allowsColumnResizing />);
    const header = screen.getAllByRole("columnheader")[0]!;
    header.focus();
    fireEvent.keyDown(header, { key: "ArrowRight", altKey: true });
    const slider = within(header).getByRole("slider");
    await waitFor(() => expect(document.activeElement).toBe(slider));
    expect(header.hasAttribute("data-resizing")).toBe(true);
  });
});

describe("DataTable 固定列与树形子行", () => {
  it("pinned=\"start\" 与 pinned=\"end\" 标记在表头与单元格上，多选列自动随起始侧固定", () => {
    render(
      <DataTable
        aria-label="固定列"
        selectionMode="multiple"
        columns={[
          { id: "name", header: "名称", isRowHeader: true, pinned: "start" },
          { id: "size", header: "大小" },
          { id: "action", header: "操作", pinned: "end" },
        ]}
        rows={[{ id: "1", name: "甲", size: 10, action: "确认" }]}
      />,
    );
    const headers = screen.getAllByRole("columnheader");
    expect(headers[0]!.getAttribute("data-pinned")).toBe("start");
    expect(headers[1]!.getAttribute("data-pinned")).toBe("start");
    expect(headers[1]!.getAttribute("data-pinned-edge")).toBe("start");
    expect(headers[2]!.hasAttribute("data-pinned")).toBe(false);
    expect(headers[3]!.getAttribute("data-pinned")).toBe("end");
    expect(headers[3]!.getAttribute("data-pinned-edge")).toBe("end");
  });

  it("树形子行：treegrid 语义、键盘 →/← 展开收起与同级排序", () => {
    interface Node {
      id: string;
      name: string;
      cost: number;
      children?: Node[];
    }
    const tree: Node[] = [
      {
        id: "p1",
        name: "主会话 A",
        cost: 20,
        children: [
          { id: "c2", name: "子代理 2", cost: 15 },
          { id: "c1", name: "子代理 1", cost: 5 },
        ],
      },
      { id: "p2", name: "主会话 B", cost: 10 },
    ];
    const cols = [
      { id: "name", header: "会话", isRowHeader: true, sortValue: (n: Node) => n.name },
      { id: "cost", header: "费用", sortValue: (n: Node) => n.cost },
    ];
    render(
      <DataTable
        aria-label="会话用量"
        columns={cols}
        rows={tree}
        getChildren={(r) => r.children}
        treeColumn="name"
        defaultSortDescriptor={{ column: "cost", direction: "ascending" }}
      />,
    );

    const grid = screen.getByRole("treegrid", { name: "会话用量" });
    // 初始收起：表头 + 2 条父行，按费用升序主会话 B(10) 在主会话 A(20) 前
    expect(within(grid).getAllByRole("row")).toHaveLength(3);
    const rowA = within(grid).getByRole("row", { name: /主会话 A/ });
    expect(rowA.getAttribute("aria-expanded")).toBe("false");

    // 键盘 → 展开，子行同级内按费用升序（子代理 1 在子代理 2 前）
    act(() => rowA.focus());
    fireEvent.keyDown(rowA, { key: "ArrowRight" });
    fireEvent.keyUp(rowA, { key: "ArrowRight" });
    expect(rowA.getAttribute("aria-expanded")).toBe("true");
    expect(within(grid).getAllByRole("row")).toHaveLength(5);
    const labels = within(grid)
      .getAllByRole("row")
      .slice(1)
      .map((r) => within(r).getByRole("rowheader").textContent);
    expect(labels).toEqual(["主会话 B", "主会话 A", "子代理 1", "子代理 2"]);

    // 键盘 ← 收起
    fireEvent.keyDown(rowA, { key: "ArrowLeft" });
    fireEvent.keyUp(rowA, { key: "ArrowLeft" });
    expect(rowA.getAttribute("aria-expanded")).toBe("false");
    expect(within(grid).getAllByRole("row")).toHaveLength(3);
  });
});
