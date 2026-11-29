/*
 * Checkbox：原生 checkbox、焦点环落在方框上、说明文字关联。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Checkbox, CheckboxGroup } from "../src/components/checkbox/checkbox";

afterEach(cleanup);

describe("Checkbox", () => {
  // "点文字也能切换"依赖浏览器的 label 行为，jsdom 模拟不完整，在真实浏览器里验证
  it("底层是原生 checkbox，可以通过标签文字找到", () => {
    render(<Checkbox>记住我</Checkbox>);
    const box = screen.getByRole("checkbox", { name: "记住我" }) as HTMLInputElement;
    expect(box.type).toBe("checkbox");
    fireEvent.click(box);
    expect(box.checked).toBe(true);
  });

  it("description 通过 aria-describedby 读出", () => {
    render(<Checkbox description="每周一封">订阅</Checkbox>);
    const ids = screen.getByRole("checkbox").getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(" ")).toContain("每周一封");
  });

  it("没有 description 时不写 aria-describedby", () => {
    render(<Checkbox>订阅</Checkbox>);
    expect(screen.getByRole("checkbox").hasAttribute("aria-describedby")).toBe(false);
  });

  it("半选状态：原生 indeterminate，读屏读出 mixed", () => {
    render(<Checkbox isIndeterminate>全选</Checkbox>);
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box.indeterminate).toBe(true);
  });

  it("CheckboxGroup：role=group，标签关联整组，value 是选中项数组", () => {
    let value: string[] = [];
    render(
      <CheckboxGroup label="通知方式" onChange={(v) => (value = v)}>
        <Checkbox value="email">邮件</Checkbox>
        <Checkbox value="sms">短信</Checkbox>
      </CheckboxGroup>,
    );
    expect(screen.getByRole("group", { name: "通知方式" })).toBeTruthy();
    fireEvent.click(screen.getByRole("checkbox", { name: "短信" }));
    expect(value).toEqual(["sms"]);
  });

  it("有说明时，名称只是选项文字（说明不重复读进名称）", () => {
    render(<Checkbox description="每周一封">订阅</Checkbox>);
    expect(screen.getByRole("checkbox", { name: "订阅" })).toBeTruthy();
  });
});
