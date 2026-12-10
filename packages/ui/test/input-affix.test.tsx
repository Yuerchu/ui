/*
 * TextField / NumberField 前后缀：作为说明关联给读屏，不进值，点前后缀聚焦输入框。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NumberField } from "../src/components/number-field/number-field";
import { TextField } from "../src/components/text-field/text-field";

afterEach(cleanup);

const describedBy = (el: HTMLElement) =>
  (el.getAttribute("aria-describedby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .filter(Boolean);

describe("前后缀", () => {
  it("TextField：前后缀和说明一起关联到 aria-describedby；值里不带前缀", () => {
    render(<TextField label="网站" prefix="https://" suffix="/" description="不含路径。" defaultValue="example.com" />);
    const input = screen.getByRole("textbox", { name: "网站" }) as HTMLInputElement;
    expect(describedBy(input)).toEqual(expect.arrayContaining(["https://", "/", "不含路径。"]));
    expect(input.value).toBe("example.com");
  });

  it("使用方写的 aria-describedby 保留", () => {
    render(
      <>
        <p id="hint">提示</p>
        <TextField label="网站" prefix="https://" aria-describedby="hint" />
      </>,
    );
    expect(describedBy(screen.getByRole("textbox"))).toEqual(expect.arrayContaining(["https://", "提示"]));
  });

  it("前缀是指向输入框的 label（点它聚焦输入框），但输入框的名称仍是字段标签", () => {
    render(<TextField label="网站" prefix="https://" />);
    const input = screen.getByRole("textbox", { name: "网站" });
    expect(screen.getByText("https://").getAttribute("for")).toBe(input.id);
  });

  it("没有可见标签时名称来自 aria-label，不被前缀改掉", () => {
    render(<TextField aria-label="搜索" prefix="https://" />);
    expect(screen.getByRole("textbox", { name: "搜索" })).toBeTruthy();
  });

  it("NumberField：后缀作为说明，步进按钮照常可用", () => {
    render(<NumberField label="服务器" suffix="台" defaultValue={3} />);
    const input = screen.getByRole("textbox", { name: "服务器" }) as HTMLInputElement;
    expect(describedBy(input)).toContain("台");
    fireEvent.click(screen.getByRole("button", { name: /增加|提高|Increase/ }));
    expect(input.value).toBe("4");
  });

  it("没有前后缀时没有多余的 aria-describedby，外层也不画边框", () => {
    render(<TextField label="名称" />);
    expect(screen.getByRole("textbox").hasAttribute("aria-describedby")).toBe(false);
    expect(document.querySelector("[data-has-affix]")).toBeNull();
  });
});
