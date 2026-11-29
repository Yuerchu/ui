/*
 * TimeZonePicker：偏移和城市、跟着语言的时区名、按城市 / 时区名 / 缩写 / 偏移搜索、当前时区排最前、选了调用 onChange。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TimeZonePicker } from "../src/components/time-zone-picker/time-zone-picker";

afterEach(cleanup);

const AT = new Date(Date.UTC(2026, 0, 15));
const ZONES = ["America/Los_Angeles", "Asia/Shanghai", "Asia/Kolkata", "Europe/London", "UTC"];

const search = (text: string) => {
  const input = screen.getByRole("combobox", { name: "时区" });
  act(() => input.focus());
  fireEvent.change(input, { target: { value: text } });
  return screen.queryAllByRole("option").map((o) => o.textContent);
};

describe("TimeZonePicker", () => {
  it("每一项是偏移和城市，描述是跟着语言的时区名", () => {
    render(<TimeZonePicker timeZones={ZONES} at={AT} />);
    fireEvent.click(screen.getByRole("button", { name: /时区/ }));
    const options = screen.getAllByRole("option");
    const texts = options.map((o) => o.textContent);
    expect(texts.some((t) => t?.startsWith("(UTC+08:00) Shanghai") && t.includes("中国标准时间"))).toBe(true);
    expect(texts.some((t) => t?.startsWith("(UTC+05:30) Kolkata"))).toBe(true);
    expect(texts.some((t) => t?.startsWith("(UTC-08:00) Los Angeles"))).toBe(true);
  });

  it("按城市、时区名、缩写、偏移搜索", () => {
    render(<TimeZonePicker timeZones={ZONES} at={AT} />);
    expect(search("shang").map((t) => t?.slice(0, 20))).toEqual(["(UTC+08:00) Shanghai"]);
    expect(search("太平洋")[0]).toContain("Los Angeles");
    expect(search("PST")[0]).toContain("Los Angeles");
    expect(search("+5:30")[0]).toContain("Kolkata");
  });

  it("当前时区排最前并标出来；选了调用 onChange", async () => {
    const onChange = vi.fn();
    const spy = vi.spyOn(Intl.DateTimeFormat.prototype, "resolvedOptions").mockReturnValue({ timeZone: "Europe/London" } as Intl.ResolvedDateTimeFormatOptions);
    render(<TimeZonePicker timeZones={ZONES} at={AT} onChange={onChange} />);
    spy.mockRestore();
    await act(async () => {});
    fireEvent.click(screen.getByRole("button", { name: /时区/ }));
    const first = screen.getAllByRole("option")[0]!;
    expect(first.textContent).toContain("London");
    expect(first.textContent).toContain("当前时区");
    fireEvent.click(screen.getByRole("option", { name: /Kolkata/ }));
    expect(onChange).toHaveBeenCalledWith("Asia/Kolkata");
  });
});
