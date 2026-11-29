/*
 * DatePicker：按钮名称、打开月历选择后关闭并更新输入框、表单值。
 */
import { parseDate } from "@internationalized/date";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { DatePicker } from "../src/components/date-picker/date-picker";

afterEach(cleanup);

describe("DatePicker", () => {
  it("点月历按钮打开，选一天后关闭并更新值", () => {
    let value = "";
    const { container } = render(
      <I18nProvider locale="zh-CN">
        <DatePicker label="交付日期" name="due" defaultValue={parseDate("2026-11-12")} onChange={(d) => (value = d?.toString() ?? "")} />
      </I18nProvider>,
    );
    expect((container.querySelector('input[name="due"]') as HTMLInputElement).value).toBe("2026-11-12");
    fireEvent.click(screen.getByRole("button", { name: /日历/ }));
    const dialog = screen.getByRole("dialog");
    const day = [...dialog.querySelectorAll(".ui-calendar__cell:not([data-outside-month])")].find((c) => c.textContent === "20")!;
    fireEvent.click(day);
    expect(value).toBe("2026-11-20");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
