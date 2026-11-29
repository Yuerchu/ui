/*
 * 日期快捷操作：Calendar 的"今天"、DatePicker / DateRangePicker 的清除、DateRangePicker 的快捷区间。
 */
import { CalendarDate, endOfMonth, getLocalTimeZone, parseDate, startOfMonth, today } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { DateRange, DateValue } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { Calendar } from "../src/components/calendar/calendar";
import { DatePicker } from "../src/components/date-picker/date-picker";
import { DateRangePicker } from "../src/components/date-range-picker/date-range-picker";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("Calendar showToday", () => {
  it("点“今天”选中今天", () => {
    let value: DateValue | null = null;
    render(<Calendar aria-label="日期" showToday defaultFocusedValue={parseDate("2020-01-15")} onChange={(v) => (value = v)} />);
    act(() => press(screen.getByRole("button", { name: "今天" })));
    expect(value!.toString()).toBe(today(getLocalTimeZone()).toString());
  });

  it("今天超出 maxValue 时按钮禁用", () => {
    render(<Calendar aria-label="日期" showToday maxValue={new CalendarDate(2020, 1, 31)} defaultFocusedValue={parseDate("2020-01-15")} />);
    expect(screen.getByRole("button", { name: "今天" }).hasAttribute("disabled")).toBe(true);
  });
});

describe("清除", () => {
  it("DatePicker：有值时显示清除按钮（不在 Tab 顺序里），点了清空并播报", () => {
    let value: DateValue | null = parseDate("2026-11-01");
    render(<DatePicker label="截止日期" isClearable defaultValue={parseDate("2026-11-01")} onChange={(v) => (value = v)} />);
    const button = screen.getByRole("button", { name: "清除" });
    expect(button.getAttribute("tabindex")).toBe("-1");
    act(() => press(button));
    expect(value).toBeNull();
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    expect(lastAnnouncement()).toBe("已清除");
  });

  it("DateRangePicker：清除整个区间", () => {
    let value: DateRange | null = null;
    render(
      <DateRangePicker
        label="周期"
        isClearable
        defaultValue={{ start: parseDate("2026-11-01"), end: parseDate("2026-11-07") }}
        onChange={(v) => (value = v)}
      />,
    );
    act(() => press(screen.getByRole("button", { name: "清除" })));
    expect(value).toBeNull();
  });
});

describe("DateRangePicker presets", () => {
  const open = () => act(() => press(screen.getAllByRole("button").find((b) => b.getAttribute("aria-haspopup"))!));

  it("点“本月”只改待定的区间，点“应用”才填好并关闭弹层", () => {
    let value: DateRange | null = null;
    render(<DateRangePicker label="周期" presets onChange={(v) => (value = v)} />);
    open();
    const group = screen.getByRole("group", { name: "快捷选项" });
    expect(within(group).getAllByRole("button").map((b) => b.textContent)).toEqual(["今天", "最近 7 天", "最近 30 天", "本月", "上月"]);
    expect(screen.getByRole("button", { name: "应用" })).toHaveProperty("disabled", true);
    act(() => press(within(group).getByRole("button", { name: "本月" })));
    expect(value).toBeNull();
    expect(screen.getByRole("button", { name: "本月" }).getAttribute("aria-pressed")).toBe("true");
    const t = today(getLocalTimeZone());
    expect(screen.getByText(`共 ${endOfMonth(t).day} 天`)).toBeTruthy();
    act(() => press(screen.getByRole("button", { name: "应用" })));
    expect(value!.start.toString()).toBe(startOfMonth(t).toString());
    expect(value!.end.toString()).toBe(endOfMonth(t).toString());
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("点“取消”不改值；再打开从当前值开始", () => {
    let value: DateRange | null = null;
    const t = today(getLocalTimeZone());
    render(<DateRangePicker label="周期" presets defaultValue={{ start: t, end: t }} onChange={(v) => (value = v)} />);
    open();
    act(() => press(screen.getByRole("button", { name: "上月" })));
    // 中文界面里 React Aria 给弹层加的隐藏关闭按钮也叫"取消"，取看得见文字的那个
    act(() => press(screen.getAllByRole("button", { name: "取消" }).find((b) => b.textContent === "取消")!));
    expect(value).toBeNull();
    expect(screen.queryByRole("dialog")).toBeNull();
    open();
    expect(screen.getByRole("button", { name: "今天" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByText("共 1 天")).toBeTruthy();
  });

  it("当前值正好是某个快捷选项时，它是按下状态", () => {
    const t = today(getLocalTimeZone());
    render(<DateRangePicker label="周期" presets defaultValue={{ start: t.subtract({ days: 6 }), end: t }} />);
    open();
    expect(screen.getByRole("button", { name: "最近 7 天" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "本月" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("自定义快捷选项", () => {
    render(<DateRangePicker label="周期" presets={[{ label: "明天", range: (t) => ({ start: t.add({ days: 1 }), end: t.add({ days: 1 }) }) }]} />);
    open();
    expect(within(screen.getByRole("group", { name: "快捷选项" })).getAllByRole("button")).toHaveLength(1);
  });
});
