/*
 * OTPField：只有一个原生 input，格子只是视觉效果（A11Y.md §3.4）。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { OTPField } from "../src/components/otp-field/otp-field";

afterEach(cleanup);

const input = () => screen.getByLabelText("验证码") as HTMLInputElement;
const cells = (container: HTMLElement) => [...container.querySelectorAll(".ui-otp-field__cell")].map((c) => c.textContent);

describe("OTPField", () => {
  it("只有一个 input，带 one-time-code 和数字键盘", () => {
    const { container } = render(<OTPField label="验证码" />);
    expect(container.querySelectorAll("input")).toHaveLength(1);
    expect(input().getAttribute("autocomplete")).toBe("one-time-code");
    expect(input().getAttribute("inputmode")).toBe("numeric");
    expect(input().getAttribute("minlength")).toBe("6");
  });

  it("格子对读屏隐藏，位数通过 aria-describedby 读出", () => {
    const { container } = render(<OTPField label="验证码" length={4} />);
    expect(container.querySelector(".ui-otp-field__cells")?.getAttribute("aria-hidden")).toBe("true");
    const described = input()
      .getAttribute("aria-describedby")!
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(described).toContain("共 4 位数字");
  });

  it("粘贴带横线和空格的验证码：去掉多余字符，按位数截断，填进格子", () => {
    let completed = "";
    const { container } = render(<OTPField label="验证码" onComplete={(c) => (completed = c)} />);
    fireEvent.change(input(), { target: { value: " 123-456 7" } });
    expect(input().value).toBe("123456");
    expect(cells(container)).toEqual(["1", "2", "3", "4", "5", "6"]);
    expect(completed).toBe("123456");
  });

  it("onComplete 只在填满时触发一次", () => {
    const calls: string[] = [];
    render(<OTPField label="验证码" length={4} onComplete={(c) => calls.push(c)} />);
    fireEvent.change(input(), { target: { value: "12" } });
    fireEvent.change(input(), { target: { value: "1234" } });
    fireEvent.change(input(), { target: { value: "12345" } });
    expect(calls).toEqual(["1234"]);
  });

  it("alphanumeric：字母转大写，其他字符去掉", () => {
    render(<OTPField label="验证码" length={8} charset="alphanumeric" />);
    expect(input().getAttribute("inputmode")).toBe("text");
    fireEvent.change(input(), { target: { value: "ab12-cd34" } });
    expect(input().value).toBe("AB12CD34");
  });

  it("digits：字母被去掉", () => {
    render(<OTPField label="验证码" />);
    fireEvent.change(input(), { target: { value: "1a2b" } });
    expect(input().value).toBe("12");
  });
});
