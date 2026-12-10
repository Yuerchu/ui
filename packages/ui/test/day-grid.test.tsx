/*
 * DayGrid：格子的名称（日期 + 数量）、分档、超过最后一天的格子为空、键盘逐天 / 逐周 / Home / End、下面一行写当前这一天。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CountGrid, DayGrid } from "../src/components/day-grid/day-grid";

afterEach(cleanup);

const DATA = { "2026-11-07": 3, "2026-11-06": 10, "2026-11-05": 1 };

describe("DayGrid", () => {
  it("格子名称写日期和数量；分档；最后一天之后的格子是空的", () => {
    render(<DayGrid aria-label="提交" data={DATA} end="2026-11-07" weeks={2} thresholds={[1, 3, 6, 10]} />);
    const grid = screen.getByRole("grid", { name: "提交" });
    const last = screen.getByRole("gridcell", { name: /2026年11月7日.*3 次/ });
    expect(last.getAttribute("data-level")).toBe("2");
    expect(screen.getByRole("gridcell", { name: /11月6日.*10 次/ }).getAttribute("data-level")).toBe("4");
    expect(screen.getByRole("gridcell", { name: /11月4日.*0 次/ }).getAttribute("data-level")).toBe("0");
    // 2026-11-07 是周六，中文一周从周一开始：周日那一格是空的
    expect(grid.querySelectorAll('[data-empty]')).toHaveLength(1);
    expect(last.getAttribute("tabindex")).toBe("0");
  });

  it("键盘：↑ 前一天、← 前一周、Home 第一天；下面一行写当前这一天", () => {
    render(<DayGrid aria-label="提交" data={DATA} end="2026-11-07" weeks={2} />);
    const last = screen.getByRole("gridcell", { name: /11月7日/ });
    act(() => last.focus());
    expect(screen.getByText("11月7日：3 次")).toBeTruthy();
    fireEvent.keyDown(last, { key: "ArrowUp" });
    expect(document.activeElement!.getAttribute("data-date")).toBe("2026-11-06");
    fireEvent.keyDown(document.activeElement!, { key: "ArrowLeft" });
    expect(document.activeElement!.getAttribute("data-date")).toBe("2026-10-30");
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement!.getAttribute("data-date")).toBe("2026-10-26");
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(document.activeElement!.getAttribute("data-date")).toBe("2026-11-07");
  });

  it("未悬停或聚焦时底部显示总数", () => {
    render(<DayGrid aria-label="提交" data={DATA} end="2026-11-07" weeks={2} formatCount={(n) => `${n} 次提交`} />);
    expect(screen.getByText("最近 2 周共 14 次提交")).toBeTruthy();
  });
});

describe("CountGrid", () => {
  const rows = [
    { id: "mon", label: "周一" },
    { id: "tue", label: "周二" },
    { id: "wed", label: "周三" },
  ];
  const cols = [
    { id: "13", label: "13 时", shortLabel: "13" },
    { id: "14", label: "14 时", shortLabel: "14" },
    { id: "15", label: "15 时", shortLabel: "15" },
  ];

  it("任意行列计数网格：读出“周三 14 时，12 次”，支持二维方向键漫游与 Home/End", () => {
    render(
      <CountGrid
        aria-label="调用热力图"
        rows={rows}
        columns={cols}
        thresholds={[1, 4, 8, 12]}
        value={(r, c) => (r === "wed" && c === "14" ? 12 : r === "mon" && c === "13" ? 2 : 0)}
      />,
    );
    const target = screen.getByRole("gridcell", { name: "周三 14 时，12 次" });
    expect(target.getAttribute("data-level")).toBe("4");

    const first = screen.getByRole("gridcell", { name: "周一 13 时，2 次" });
    expect(first.getAttribute("tabindex")).toBe("0");
    act(() => first.focus());
    expect(screen.getByText("周一 13 时，2 次")).toBeTruthy();

    fireEvent.keyDown(first, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(target);
    expect(screen.getByText("周三 14 时，12 次")).toBeTruthy();

    fireEvent.keyDown(target, { key: "End" });
    expect(document.activeElement!.getAttribute("aria-label")).toBe("周三 15 时，0 次");
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(document.activeElement!.getAttribute("aria-label")).toBe("周三 13 时，0 次");
  });
});
