/*
 * DateRangePicker：两组输入的名称、月历里点两下选区间、表单的两个值。
 */
import { parseDate } from "@internationalized/date";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { DateRangePicker } from "../src/components/date-range-picker/date-range-picker";

afterEach(cleanup);

describe("DateRangePicker", () => {
  it("月历里点开始和结束，点“应用”后弹层关闭并更新表单值", () => {
    let value = "";
    const { container } = render(
      <I18nProvider locale="zh-CN">
        <DateRangePicker
          label="统计周期"
          startName="from"
          endName="to"
          defaultValue={{ start: parseDate("2026-11-02"), end: parseDate("2026-11-05") }}
          onChange={(r) => (value = r ? `${r.start}/${r.end}` : "")}
        />
      </I18nProvider>,
    );
    expect(screen.getAllByRole("group").length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole("button", { name: /日历/ }));
    const dialog = screen.getByRole("dialog");
    const day = (d: string) => [...dialog.querySelectorAll(".ui-calendar__cell:not([data-outside-month])")].find((c) => c.textContent === d)!;
    fireEvent.click(day("10"));
    fireEvent.click(day("18"));
    // 选完只是待定：显示天数，还没写回
    expect(value).toBe("");
    expect(dialog.textContent).toContain("共 9 天");
    fireEvent.click(screen.getByRole("button", { name: "应用" }));
    expect(value).toBe("2026-11-10/2026-11-18");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect((container.querySelector('input[name="from"]') as HTMLInputElement).value).toBe("2026-11-10");
    expect((container.querySelector('input[name="to"]') as HTMLInputElement).value).toBe("2026-11-18");
  });
});
