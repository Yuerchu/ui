/*
 * Switch：role="switch" 的原生 checkbox，开启态颜色可由区域切换。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Switch } from "../src/components/switch/switch";

afterEach(cleanup);

describe("Switch", () => {
  it("底层是 role=switch 的原生 checkbox", () => {
    render(<Switch>邮件通知</Switch>);
    const el = screen.getByRole("switch", { name: "邮件通知" }) as HTMLInputElement;
    expect(el.type).toBe("checkbox");
    fireEvent.click(el);
    expect(el.checked).toBe(true);
  });

  it("description 通过 aria-describedby 读出", () => {
    render(<Switch description="新设备登录时验证">两步验证</Switch>);
    const ids = screen.getByRole("switch").getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(" ")).toContain("新设备登录时验证");
  });

  it("只读时不能切换", () => {
    render(
      <Switch isReadOnly defaultSelected>
        审计日志
      </Switch>,
    );
    const el = screen.getByRole("switch") as HTMLInputElement;
    fireEvent.click(el);
    expect(el.checked).toBe(true);
  });

  it("有说明时，名称只是选项文字（说明不重复读进名称）", () => {
    render(<Switch description="新设备登录时验证">两步验证</Switch>);
    expect(screen.getByRole("switch", { name: "两步验证" })).toBeTruthy();
  });
});
