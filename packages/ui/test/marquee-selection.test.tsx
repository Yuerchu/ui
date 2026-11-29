/*
 * 框选：命中、追加、点空白清空、取消、虚拟滚动时屏幕外的行、GridList / Table 接入。
 * jsdom 没有布局：给列表和行写死位置（每行 40px 高，从 y=0 开始）。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef, useState } from "react";
import type { Key, Selection } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GridList, GridListItem } from "../src/components/grid-list/grid-list";
import { Cell, Column, Row, Table, TableBody, TableHeader } from "../src/components/table/table";
import { useMarqueeSelection } from "../src/lib/marquee-selection";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const rect = (left: number, top: number, width: number, height: number) =>
  ({ x: left, y: top, left, top, width, height, right: left + width, bottom: top + height, toJSON: () => ({}) }) as DOMRect;

/** 列表 400×400；行按 data-key 的顺序每 40px 一行，行宽 300（右边 100px 是空白） */
function layout(list: HTMLElement, rows: string, place?: (el: HTMLElement, index: number) => DOMRect) {
  vi.spyOn(list, "getBoundingClientRect").mockReturnValue(rect(0, 0, 400, 400));
  Object.defineProperty(list, "clientWidth", { configurable: true, value: 400 });
  Object.defineProperty(list, "clientHeight", { configurable: true, value: 400 });
  list.querySelectorAll<HTMLElement>(rows).forEach((el, index) => {
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue(place ? place(el, index) : rect(0, index * 40, 300, 40));
  });
}

const mouse = { pointerId: 1, pointerType: "mouse", button: 0 };
function drag(from: Element, start: [number, number], end: [number, number], modifiers: Record<string, boolean> = {}) {
  fireEvent.pointerDown(from, { ...mouse, ...modifiers, clientX: start[0], clientY: start[1] });
  fireEvent.pointerMove(window, { ...mouse, clientX: end[0], clientY: end[1] });
}
const release = (x: number, y: number) => fireEvent.pointerUp(window, { ...mouse, clientX: x, clientY: y });

const keys = (selection: Selection | undefined) => (selection === "all" ? ["all"] : [...(selection ?? [])].map(String).sort());

/** 直接测 hook：DOM 里只渲染了一部分行，模拟虚拟滚动 */
function Harness({ rendered, all, mode = "rows", onChange }: { rendered: string[]; all: string[]; mode?: "rows" | "rects"; onChange: (keys: Set<Key>) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [selection, setSelection] = useState<Set<Key>>(new Set());
  useMarqueeSelection({
    ref,
    enabled: true,
    itemSelector: "[data-key]",
    mode,
    getKeys: () => all,
    isDisabled: (key) => key === "c",
    getSelection: () => selection,
    setSelection: (next) => { setSelection(next); onChange(next); },
  });
  return (
    <div ref={ref} data-testid="list">
      {rendered.map((key) => <div key={key} data-key={key}>{key}</div>)}
    </div>
  );
}

describe("useMarqueeSelection", () => {
  it("rows 模式：首尾命中之间没渲染的行也选中，禁用的跳过", () => {
    const onChange = vi.fn();
    render(<Harness rendered={["a", "e"]} all={["a", "b", "c", "d", "e"]} onChange={onChange} />);
    const list = screen.getByTestId("list");
    // a 在第 0 行，e 在第 4 行（中间三行没有渲染）
    layout(list, "[data-key]", (_, index) => rect(0, index === 0 ? 0 : 160, 300, 40));
    drag(list, [350, 10], [50, 190]);
    expect(keys(onChange.mock.lastCall?.[0])).toEqual(["a", "b", "d", "e"]);
    expect(list.querySelector(".ui-marquee")).toBeTruthy();
    release(50, 190);
    expect(list.querySelector(".ui-marquee")).toBeNull();
  });

  it("rects 模式只选框住的项", () => {
    const onChange = vi.fn();
    render(<Harness rendered={["a", "b", "d"]} all={["a", "b", "d"]} mode="rects" onChange={onChange} />);
    const list = screen.getByTestId("list");
    // 三张卡片排成一行：a(0-100) b(120-220) d(240-340)
    layout(list, "[data-key]", (_, index) => rect(index * 120, 0, 100, 100));
    drag(list, [10, 150], [130, 50]);
    expect(keys(onChange.mock.lastCall?.[0])).toEqual(["a", "b"]);
  });

  it("没拖过阈值不选；按下后首次移动前失焦，旧手势作废", () => {
    const onChange = vi.fn();
    render(<Harness rendered={["a", "b"]} all={["a", "b"]} onChange={onChange} />);
    const list = screen.getByTestId("list");
    layout(list, "[data-key]");
    drag(list, [350, 10], [352, 12]);
    expect(onChange).not.toHaveBeenCalled();
    release(352, 12);
    fireEvent.pointerDown(list, { ...mouse, clientX: 350, clientY: 10 });
    fireEvent.blur(window);
    fireEvent.pointerMove(window, { ...mouse, clientX: 50, clientY: 70 });
    release(50, 70);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("触屏和右键不开始框选", () => {
    const onChange = vi.fn();
    render(<Harness rendered={["a", "b"]} all={["a", "b"]} onChange={onChange} />);
    const list = screen.getByTestId("list");
    layout(list, "[data-key]");
    fireEvent.pointerDown(list, { ...mouse, pointerType: "touch", clientX: 350, clientY: 10 });
    fireEvent.pointerMove(window, { ...mouse, pointerType: "touch", clientX: 50, clientY: 70 });
    fireEvent.pointerDown(list, { ...mouse, pointerId: 2, button: 2, clientX: 350, clientY: 10 });
    fireEvent.pointerMove(window, { ...mouse, pointerId: 2, clientX: 50, clientY: 70 });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("点在滚动条上不开始", () => {
    const onChange = vi.fn();
    render(<Harness rendered={["a", "b"]} all={["a", "b"]} onChange={onChange} />);
    const list = screen.getByTestId("list");
    layout(list, "[data-key]");
    Object.defineProperty(list, "clientWidth", { configurable: true, value: 385 });
    drag(list, [392, 10], [50, 70]);
    expect(onChange).not.toHaveBeenCalled();
  });
});

const files = ["报告.pdf", "设计稿.fig", "合同.docx", "照片.jpg"].map((name, index) => ({ id: `f${index}`, name }));

function Files({ onChange, defaultSelectedKeys, disabledKeys }: { onChange?: (keys: Selection) => void; defaultSelectedKeys?: string[]; disabledKeys?: string[] }) {
  return (
    <GridList aria-label="文件" selectionMode="multiple" allowsMarqueeSelection items={files}
      defaultSelectedKeys={defaultSelectedKeys} disabledKeys={disabledKeys} onSelectionChange={onChange}>
      {(file) => <GridListItem id={file.id}>{file.name}</GridListItem>}
    </GridList>
  );
}
const grid = () => screen.getByRole("grid");
const selectedRows = () => screen.getAllByRole("row").filter((row) => row.getAttribute("aria-selected") === "true").map((row) => row.dataset.key);

describe("GridList 框选", () => {
  it("从空白处拖出矩形选中框住的行，选择写回列表并通知", () => {
    const onChange = vi.fn();
    render(<Files onChange={onChange} />);
    layout(grid(), "[role=row]");
    drag(grid(), [350, 50], [350, 100]);
    release(350, 100);
    expect(selectedRows()).toEqual(["f1", "f2"]);
    expect(keys(onChange.mock.lastCall?.[0])).toEqual(["f1", "f2"]);
  });

  it("从行上开始拖：松手后起点那一行不会被当成点击再切换一次", () => {
    render(<Files defaultSelectedKeys={["f0"]} />);
    layout(grid(), "[role=row]");
    const start = screen.getByText("设计稿.fig");
    drag(start, [100, 50], [100, 130], { ctrlKey: true });
    fireEvent.pointerUp(screen.getByText("照片.jpg"), { ...mouse, ctrlKey: true, clientX: 100, clientY: 130 });
    fireEvent.click(screen.getByText("照片.jpg"), { ctrlKey: true, clientX: 100, clientY: 130 });
    expect(selectedRows()).toEqual(["f0", "f1", "f2", "f3"]);
  });

  it("按住 Ctrl / Shift 在原来的选择上追加；不按时替换", () => {
    render(<Files defaultSelectedKeys={["f0"]} />);
    layout(grid(), "[role=row]");
    drag(grid(), [350, 130], [350, 150], { ctrlKey: true });
    release(350, 150);
    expect(selectedRows()).toEqual(["f0", "f3"]);
    drag(grid(), [350, 90], [350, 100], { shiftKey: true });
    release(350, 100);
    expect(selectedRows()).toEqual(["f0", "f2", "f3"]);
    drag(grid(), [350, 50], [350, 60]);
    release(350, 60);
    expect(selectedRows()).toEqual(["f1"]);
  });

  it("点一下空白处清空；按 Esc 取消框选并恢复原来的选择", () => {
    render(<Files defaultSelectedKeys={["f0"]} />);
    layout(grid(), "[role=row]");
    drag(grid(), [350, 50], [350, 150]);
    expect(selectedRows()).toEqual(["f1", "f2", "f3"]);
    fireEvent.keyDown(window, { key: "Escape" });
    release(350, 150);
    expect(selectedRows()).toEqual(["f0"]);
    fireEvent.pointerDown(grid(), { ...mouse, clientX: 350, clientY: 50 });
    release(350, 50);
    expect(selectedRows()).toEqual([]);
  });

  it("拖动中窗口失焦：恢复开始前的选择", () => {
    render(<Files defaultSelectedKeys={["f3"]} />);
    layout(grid(), "[role=row]");
    drag(grid(), [350, 10], [350, 60]);
    expect(selectedRows()).toEqual(["f0", "f1"]);
    fireEvent.blur(window);
    expect(selectedRows()).toEqual(["f3"]);
  });

  it("禁用的行不会被框选", () => {
    render(<Files disabledKeys={["f1"]} />);
    layout(grid(), "[role=row]");
    drag(grid(), [350, 10], [350, 150]);
    expect(selectedRows()).toEqual(["f0", "f2", "f3"]);
  });

  it("从勾选框上按下不开始框选", () => {
    const onChange = vi.fn();
    render(<Files onChange={onChange} />);
    layout(grid(), "[role=row]");
    const checkbox = screen.getAllByRole("checkbox")[0]!;
    fireEvent.pointerDown(checkbox, { ...mouse, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { ...mouse, clientX: 10, clientY: 150 });
    expect(screen.getByRole("grid").querySelector(".ui-marquee")).toBeNull();
  });

  it("没写 allowsMarqueeSelection 或不是多选时不启用", () => {
    render(
      <GridList aria-label="单选" selectionMode="single" allowsMarqueeSelection>
        <GridListItem id="a">甲</GridListItem>
      </GridList>,
    );
    expect(grid().hasAttribute("data-marquee")).toBe(false);
  });
});

describe("Table 框选", () => {
  const rows = [{ id: "r0", name: "甲" }, { id: "r1", name: "乙" }, { id: "r2", name: "丙" }];
  function People() {
    return (
      <Table aria-label="成员" selectionMode="multiple" allowsMarqueeSelection>
        <TableHeader>
          <Column isRowHeader>名称</Column>
        </TableHeader>
        <TableBody items={rows}>
          {(row) => <Row id={row.id}><Cell>{row.name}</Cell></Row>}
        </TableBody>
      </Table>
    );
  }

  it("从行里的文字开始拖，选中经过的行；表头不开始", () => {
    const { container } = render(<People />);
    const box = container.querySelector<HTMLElement>(".ui-table__container")!;
    layout(box, ".ui-table__body [role=row]", (_, index) => rect(0, 40 + index * 40, 400, 40));
    const header = screen.getByRole("columnheader");
    fireEvent.pointerDown(header, { ...mouse, clientX: 10, clientY: 10 });
    fireEvent.pointerMove(window, { ...mouse, clientX: 10, clientY: 150 });
    expect(box.querySelector(".ui-marquee")).toBeNull();
    release(10, 150);
    drag(screen.getByText("甲"), [200, 50], [200, 130]);
    release(200, 130);
    const selected = screen.getAllByRole("row").filter((row) => row.getAttribute("aria-selected") === "true").map((row) => row.dataset.key);
    expect(selected).toEqual(["r0", "r1", "r2"]);
  });
});
