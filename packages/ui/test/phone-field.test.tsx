/*
 * PhoneField：按国家分组、E.164 和 isValid、粘贴带区号换国家、离开时校验、从国际格式还原。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PhoneField } from "../src/components/phone-field/phone-field";

afterEach(cleanup);

const number = () => screen.getByRole("textbox", { name: "号码" }) as HTMLInputElement;

describe("PhoneField", () => {
  it("按国家分组，给出 E.164 和 isValid", () => {
    const onChange = vi.fn();
    render(<PhoneField onChange={onChange} />);
    fireEvent.change(number(), { target: { value: "13800138000" } });
    expect(number().value).toBe("138 0013 8000");
    expect(onChange).toHaveBeenLastCalledWith({ e164: "+8613800138000", country: "CN", isValid: true });
    expect(screen.getByText("+86")).toBeTruthy();
  });

  it("粘贴带区号的号码换到那个国家", () => {
    const onChange = vi.fn();
    render(<PhoneField onChange={onChange} />);
    fireEvent.change(number(), { target: { value: "+1 415 555 2671" } });
    expect(onChange).toHaveBeenLastCalledWith({ e164: "+14155552671", country: "US", isValid: true });
    expect(number().value).toBe("(415) 555-2671");
    expect(screen.getByText("+1")).toBeTruthy();
  });

  it("离开时号码不对才显示错误；必填没填", () => {
    render(<PhoneField isRequired />);
    fireEvent.change(number(), { target: { value: "12345" } });
    expect(screen.queryByText("电话号码格式有误，请检查位数")).toBeNull();
    act(() => number().focus());
    act(() => number().blur());
    expect(screen.getByText("电话号码格式有误，请检查位数")).toBeTruthy();
    fireEvent.change(number(), { target: { value: "" } });
    expect(screen.getByText("请填写电话号码")).toBeTruthy();
  });

  it("从国际格式还原国家和号码", () => {
    render(<PhoneField defaultValue="+442071838750" />);
    expect(number().value).toBe("020 7183 8750");
    expect(screen.getByText("+44")).toBeTruthy();
  });
});
