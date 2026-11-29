import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Kanban, KanbanCard, KanbanColumn, type KanbanColumnData, type KanbanItem, type KanbanMove,
} from "../src/components/kanban/kanban";
import { matchesMove, proposeMove, validateColumns } from "../src/components/kanban/kanban-order";
import { announcements, resetAnnouncements } from "./announcer";

type Card = KanbanItem & { note?: string };
type Columns = KanbanColumnData<Card>[];
const columns = (): Columns => [
  { id: "todo", heading: "待办", cards: [{ id: "a", textValue: "甲" }, { id: "b", textValue: "乙" }] },
  { id: "doing", heading: "进行中", cards: [{ id: "c", textValue: "丙" }] },
  { id: "empty", heading: "空列", cards: [] },
];
const source = { cardId: "a", fromColumnId: "todo" };
const ids = (data: Columns) => data.map((c) => c.cards.map((item) => item.id));
const copy = (data: Columns) => data.map((c) => ({ ...c, cards: c.cards.map((item) => ({ ...item, note: "新内容" })) }));
const afterC = { position: "after", key: "c" } as const;
const confirmed = () => announcements().filter((s) => /已移到|Moved to/.test(s));

afterEach(() => { cleanup(); resetAnnouncements(); });

describe("Kanban order", () => {
  it("同列向下与向上：以移除后的锚点算最终位置，保留原数组与卡片身份", () => {
    const before = columns();
    const after = proposeMove(before, source, "todo", { position: "after", key: "b" })!;
    expect(after).not.toBeNull();
    expect(after.move).toEqual({ ...source, toColumnId: "todo", index: 1 });
    expect(ids(after.columns)).toEqual([["b", "a"], ["c"], []]);
    expect(ids(before)).toEqual([["a", "b"], ["c"], []]);
    expect(after.columns[0]!.cards[1]).toBe(before[0]!.cards[0]);
    expect(after.columns[1]).toBe(before[1]);
    const restored = proposeMove(after.columns, source, "todo", { position: "before", key: "b" });
    expect(restored && ids(restored.columns)).toEqual(ids(before));
  });

  it("跨列一次更新两列，不改变无关列；空列与折叠列末都可追加", () => {
    const before = columns();
    const cross = proposeMove(before, source, "doing", afterC)!;
    expect(ids(cross.columns)).toEqual([["b"], ["c", "a"], []]);
    expect(cross.move.index).toBe(1);
    expect(cross.columns[1]!.cards[1]).toBe(before[0]!.cards[0]);
    expect(cross.columns[2]).toBe(before[2]);
    expect(proposeMove(before, source, "empty", { position: "empty" })?.move.index).toBe(0);
    expect(proposeMove(before, source, "doing", { position: "end" })?.move.index).toBe(1);
  });

  it("不把过期源、错误锚点或已经有卡的空列落点当作追加", () => {
    const before = columns();
    expect(proposeMove(before, { cardId: "a", fromColumnId: "doing" }, "empty", { position: "empty" })).toBeNull();
    expect(proposeMove(before, source, "missing", { position: "end" })).toBeNull();
    expect(proposeMove(before, source, "doing", { position: "before", key: "gone" })).toBeNull();
    expect(proposeMove(before, source, "doing", { position: "after", key: "b" })).toBeNull();
    expect(proposeMove(before, source, "doing", { position: "empty" })).toBeNull();
  });

  it("拖回自己的边缘或已经相邻的位置不提出更新", () => {
    const before = columns();
    expect(proposeMove(before, source, "todo", { position: "before", key: "a" })).toBeNull();
    expect(proposeMove(before, source, "todo", { position: "before", key: "b" })).toBeNull();
    expect(proposeMove(before, { ...source, cardId: "b" }, "todo", { position: "end" })).toBeNull();
  });

  it("业务键在本看板唯一且非空；读屏文字不能全是空白", () => {
    const data = columns();
    expect(() => validateColumns([...data, data[0]!])).toThrow(/column ids/);
    expect(() => validateColumns([...data, { id: "more", heading: "其他", cards: data[0]!.cards }])).toThrow(/card ids/);
    expect(() => validateColumns([{ id: "", heading: "列", cards: [] }])).toThrow(/column ids/);
    expect(() => validateColumns([{ id: "x", heading: " ", cards: [] }])).toThrow(/heading/);
    expect(() => validateColumns([{ ...data[0]!, cards: [{ id: "x", textValue: " " }] }])).toThrow(/textValue/);
  });

  it("克隆对象或修改正文不影响移动确认，但错误顺序不能通过", () => {
    const before = columns();
    const result = proposeMove(before, source, "doing", afterC)!;
    expect(matchesMove(copy(result.columns), result.columns, result.move)).toBe(true);
    expect(matchesMove(before, result.columns, result.move)).toBe(false);
    const wrong = result.columns.map((c) => c.id === "doing" ? { ...c, cards: [...c.cards].reverse() } : c);
    expect(matchesMove(wrong, result.columns, result.move)).toBe(false);
  });
});

type MoveHandler = (next: Columns, move: KanbanMove) => void | boolean | string;
function board(data: Columns, onMove: MoveHandler, locale = "zh-CN") {
  return <I18nProvider locale={locale}>
    <button type="button">外部</button>
    <Kanban aria-label="测试看板" columns={data} onMove={onMove}>
      {(column) => <KanbanColumn column={column}>
        {(card) => <KanbanCard card={card}>{card.textValue}</KanbanCard>}
      </KanbanColumn>}
    </Kanban>
  </I18nProvider>;
}
function enter(el: HTMLElement) {
  act(() => el.focus());
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
}
function menuMove() {
  enter(screen.getByRole("button", { name: "移动甲" }));
  enter(screen.getByRole("menuitem", { name: "移到进行中" }));
}

describe("Kanban component", () => {
  it("移动回调仅是提议；无关渲染不算接受，真正提交后才按实际位次播报一次", async () => {
    const data = columns();
    const onMove = vi.fn<MoveHandler>();
    const view = render(board(data, onMove));
    menuMove();
    expect(onMove).toHaveBeenCalledTimes(1);
    const [next, move] = onMove.mock.calls[0]!;
    expect(move).toEqual({ ...source, toColumnId: "doing", index: 1 });
    expect(ids(next)).toEqual([["b"], ["c", "a"], []]);
    expect(confirmed()).toEqual([]);
    const outside = screen.getByRole("button", { name: "外部" });
    act(() => outside.focus());
    view.rerender(board(copy(data), onMove));
    expect(confirmed()).toEqual([]);
    view.rerender(board(copy(next), onMove));
    view.rerender(board(copy(next), onMove, "en-US"));
    expect(confirmed()).toEqual(["已移到 进行中，第 2 个"]);
    await act(async () => { await new Promise<void>((done) => requestAnimationFrame(() => done())); });
    expect(document.activeElement).toBe(outside);
  });

  it("明确拒绝后，即使外部稍后更新成相同顺序也不误播", () => {
    const data = columns();
    const reject = vi.fn<MoveHandler>(() => false);
    const view = render(board(data, reject));
    menuMove();
    expect(reject).toHaveBeenCalledTimes(1);
    view.rerender(board(reject.mock.calls[0]![0], reject));
    expect(confirmed()).toEqual([]);
  });

  it("先收到不兼容的实际顺序即作废旧提议，不对后续外部排序误报", () => {
    const data = columns();
    const notify = vi.fn<MoveHandler>();
    const view = render(board(data, notify));
    menuMove();
    const unrelated = data.map((c) => c.id === "todo" ? { ...c, cards: [...c.cards].reverse() } : c);
    view.rerender(board(unrelated, notify));
    view.rerender(board(notify.mock.calls[0]![0], notify));
    expect(confirmed()).toEqual([]);
  });

  it("列头读出数量，受控折叠不会自行展开，展开后原卡仍在", () => {
    const changed = vi.fn();
    const data = columns();
    const widget = (fold: boolean) => <Kanban columns={data} onMove={vi.fn()}>
      {(c) => <KanbanColumn column={c} isCollapsed={c.id === "doing" && fold} onCollapsedChange={changed}>
        {(card) => <KanbanCard card={card} />}
      </KanbanColumn>}
    </Kanban>;
    const view = render(widget(true));
    const toggle = screen.getByRole("button", { name: "进行中 1 张卡片" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("button", { name: "追加到进行中列末" })).toBeTruthy();
    expect(screen.queryByRole("grid", { name: "进行中" })).toBeNull();
    fireEvent.click(toggle);
    expect(changed.mock.calls).toEqual([[false]]);
    expect(screen.queryByRole("grid", { name: "进行中" })).toBeNull();
    view.rerender(widget(false));
    expect(within(screen.getByRole("grid", { name: "进行中" })).getByRole("row", { name: "丙" })).toBeTruthy();
  });

  it("业务按钮不触发移动；两个相同业务 ID 的看板各自有名称", () => {
    const action = vi.fn(), move = vi.fn();
    render(<>{board(columns(), move)}<Kanban aria-label="另一个看板" columns={columns()} onMove={move}>
      {(column) => <KanbanColumn column={column}>{(card) => <KanbanCard card={card}
        actions={<button type="button" onClick={action}>业务动作</button>}>{card.textValue}</KanbanCard>}</KanbanColumn>}
    </Kanban></>);
    const other = screen.getByRole("region", { name: "另一个看板" });
    fireEvent.click(within(other).getAllByRole("button", { name: "业务动作" })[0]!);
    expect(action).toHaveBeenCalledTimes(1);
    expect(move).not.toHaveBeenCalled();
    expect(screen.getByRole("region", { name: "测试看板" })).not.toBe(other);
  });

  it("只读时没有拖动手柄、移动菜单和折叠列落点，键盘仍能到卡片和列标题", () => {
    render(
      <Kanban aria-label="只读看板" columns={columns()} isReadOnly>
        {(column) => (
          <KanbanColumn column={column} isCollapsed={column.id === "doing"}>
            {(card) => <KanbanCard card={card}>{card.textValue}</KanbanCard>}
          </KanbanColumn>
        )}
      </Kanban>,
    );
    expect(screen.queryByRole("button", { name: /移动/ })).toBeNull();
    expect(document.querySelector(".ui-grid-list-item__drag")).toBeNull();
    expect(screen.queryByRole("button", { name: "追加到进行中列末" })).toBeNull();
    expect(screen.getByRole("grid", { name: "待办" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /进行中/ })).toBeTruthy();
    screen.getByRole("row", { name: "甲" }).focus();
    expect(document.activeElement).toBe(screen.getByRole("row", { name: "甲" }));
  });

  it("拒绝时返回说明会读出来；返回 false 仍然不播报", () => {
    const onMove = vi.fn<MoveHandler>(() => "这列已锁定");
    const { rerender } = render(board(columns(), onMove));
    menuMove();
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(announcements()).toContain("这列已锁定");
    expect(confirmed()).toEqual([]);
    rerender(board(columns(), () => false));
    resetAnnouncements();
    menuMove();
    expect(announcements()).toEqual([]);
  });
});
