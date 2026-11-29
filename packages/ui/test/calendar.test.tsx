/*
 * Calendar / RangeCalendar：中文周一开始、方向键选择、翻页按钮名称、区间选择、多个月的标题。
 */
import { CalendarDate, parseDate } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { Calendar, RangeCalendar } from "../src/components/calendar/calendar";

afterEach(cleanup);

const zh = (ui: React.ReactNode) => render(<I18nProvider locale="zh-CN">{ui}</I18nProvider>);

describe("Calendar", () => {
  it("中文：周一开始，翻页按钮有名称；→ + Enter 选下一天", () => {
    let value = "";
    zh(<Calendar aria-label="交付日期" defaultValue={parseDate("2026-11-12")} onChange={(d) => (value = d.toString())} />);
    // 星期表头对读屏隐藏（每个日期自己读出完整日期），直接查 th
    expect([...document.querySelectorAll("th")].map((th) => th.textContent).join("")).toBe("一二三四五六日");
    expect(screen.getByRole("button", { name: "上一页" })).toBeTruthy();
    const selected = document.querySelector(".ui-calendar__cell[data-selected]") as HTMLElement;
    act(() => selected.focus());
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    fireEvent.keyDown(document.activeElement!, { key: "Enter" });
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    expect(value).toBe("2026-11-13");
  });

  it("区间：两次点击选开始和结束；两个月各有标题", () => {
    let value = "";
    zh(
      <RangeCalendar
        aria-label="出行日期"
        visibleMonths={2}
        defaultFocusedValue={parseDate("2026-11-01")}
        onChange={(r) => (value = `${r.start.toString()}/${r.end.toString()}`)}
      />,
    );
    expect([...document.querySelectorAll(".ui-calendar__caption")].map((c) => c.textContent)).toEqual(["2026年11月", "2026年12月"]);
    const cell = (day: string, month = 0) =>
      [...document.querySelectorAll(".ui-calendar__grid")[month]!.querySelectorAll(".ui-calendar__cell:not([data-outside-month])")].find(
        (c) => c.textContent === day,
      )!;
    fireEvent.click(cell("20"));
    fireEvent.click(cell("3", 1));
    expect(value).toBe("2026-11-20/2026-12-03");
  });
});

describe("Calendar 农历和节假日", () => {
  it("日期下面写农历、节气，节日名优先；读屏的说明挂在格子上", () => {
    render(
      <Calendar
        aria-label="日历"
        showLunar
        defaultFocusedValue={new CalendarDate(2026, 11, 7)}
        holidays={[{ date: "2026-11-11", type: "off", name: "测试节" }, { date: "2026-11-14", type: "work" }]}
      />,
    );
    const cell = (label: RegExp) => screen.getByRole("button", { name: label });
    const note = (el: HTMLElement) => el.querySelector(".ui-calendar__note")?.textContent;
    expect(note(cell(/11月7日/))).toBe("立冬");
    expect(note(cell(/11月9日/))).toBe("十月");
    expect(note(cell(/11月10日/))).toBe("初二");
    expect(note(cell(/11月11日/))).toBe("测试节");
    expect(cell(/11月11日/).querySelector(".ui-calendar__tag")!.textContent).toBe("休");
    expect(cell(/11月14日/).querySelector(".ui-calendar__tag")!.textContent).toBe("班");
    const described = cell(/11月11日/).getAttribute("aria-describedby")!;
    expect(document.getElementById(described)!.textContent).toBe("测试节，放假，农历十月初三");
  });

  it("没开时格子里只有日期", () => {
    render(<Calendar aria-label="日历" defaultFocusedValue={new CalendarDate(2026, 11, 7)} />);
    expect(screen.getByRole("button", { name: /11月7日/ }).textContent).toBe("7");
  });
});
