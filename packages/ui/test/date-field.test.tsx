/*
 * DateField / TimeField：中文分段顺序、24 小时制、输入数字、表单提交值。
 */
import { parseDate, parseTime } from "@internationalized/date";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { DateField, TimeField } from "../src/components/date-field/date-field";

afterEach(cleanup);

const zh = (ui: React.ReactNode) => render(<I18nProvider locale="zh-CN">{ui}</I18nProvider>);

describe("DateField / TimeField", () => {
  it("中文：日期按年 / 月 / 日排列，时间是 24 小时制", () => {
    zh(
      <>
        <DateField label="生日" defaultValue={parseDate("1998-05-20")} />
        <TimeField label="提醒时间" defaultValue={parseTime("14:05")} />
      </>,
    );
    expect(screen.getAllByRole("spinbutton").map((s) => s.textContent)).toEqual(["1998", "5", "20", "14", "05"]);
  });

  // 打数字靠 beforeinput 事件，jsdom 模拟不了，在浏览器测试里用真实键盘测
  it("↑ 调整小时和分钟", () => {
    let value = "";
    zh(<TimeField label="提醒时间" defaultValue={parseTime("09:30")} onChange={(t) => (value = t?.toString() ?? "")} />);
    const [hour, minute] = screen.getAllByRole("spinbutton");
    act(() => hour!.focus());
    fireEvent.keyDown(hour!, { key: "ArrowUp" });
    act(() => minute!.focus());
    fireEvent.keyDown(minute!, { key: "ArrowUp" });
    expect(value).toBe("10:31:00");
  });

  it("写 name 时表单值是 ISO 字符串", () => {
    const { container } = zh(<DateField label="生日" name="birthday" defaultValue={parseDate("1998-05-20")} />);
    expect((container.querySelector('input[name="birthday"]') as HTMLInputElement).value).toBe("1998-05-20");
  });
});
