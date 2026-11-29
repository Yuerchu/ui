/*
 * SettingsList：行的名称和说明通过 context 关联到控件；组是带名称的 section。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, expectTypeOf, it, vi } from "vitest";
import {
  SettingsGroup, SettingsNavRow, SettingsRow, type SettingsNavRowProps,
} from "../src/components/settings-list/settings-list";
import { Switch } from "../src/components/switch/switch";
import { TextField } from "../src/components/text-field/text-field";

afterEach(cleanup);

describe("SettingsList", () => {
  it("开关和输入框的名称、说明来自行", () => {
    render(
      <SettingsGroup heading="通知">
        <SettingsRow label="邮件通知" description="有人提到你时发邮件。">
          <Switch />
        </SettingsRow>
        <SettingsRow label="默认开票人">
          <TextField defaultValue="沈知行" />
        </SettingsRow>
      </SettingsGroup>,
    );
    expect(screen.getByRole("region", { name: "通知" })).toBeTruthy();
    const sw = screen.getByRole("switch", { name: "邮件通知" });
    expect(sw.getAttribute("aria-describedby")!.split(" ").map((id) => document.getElementById(id)?.textContent)).toContain("有人提到你时发邮件。");
    expect(screen.getByRole("textbox", { name: "默认开票人" })).toBeTruthy();
  });

  it("不写标题时整组直接是一张卡片，不指向不存在的 id", () => {
    const { container } = render(
      <SettingsGroup>
        <SettingsRow label="邮件通知">
          <Switch />
        </SettingsRow>
      </SettingsGroup>,
    );
    const group = container.querySelector(".ui-settings-group")!;
    // 没有 id 可指；指着一个不存在的 id 是无效标注，section 也不再有名称
    expect(group.getAttribute("aria-labelledby")).toBeNull();
    expect(container.querySelector(".ui-settings-group__header")).toBeNull();
    expect(container.querySelector("h2, h3, h4, h5, h6")).toBeNull();
    expect(screen.queryByRole("region")).toBeNull();
    // 卡片还在，行也还由它分隔
    expect(container.querySelector(".ui-settings-group__rows")).toBeTruthy();
    expect(screen.getByRole("switch", { name: "邮件通知" })).toBeTruthy();
  });

  it("标题级别可以改", () => {
    render(
      <SettingsGroup heading="账号" headingLevel={3}>
        <SettingsRow label="名称">
          <TextField />
        </SettingsRow>
      </SettingsGroup>,
    );
    expect(screen.getByRole("heading", { level: 3, name: "账号" })).toBeTruthy();
  });

  it("导航行是单个原生按钮：独立的名称和说明，点说明也把按钮本身作为 PressEvent.target", () => {
    expectTypeOf<Extract<keyof SettingsNavRowProps, "children" | "href">>().toBeNever();
    expectTypeOf<SettingsNavRowProps["label"]>().toEqualTypeOf<string>();
    expectTypeOf<Required<SettingsNavRowProps>["description"]>().toEqualTypeOf<string>();
    const pressed = vi.fn();
    const ref = createRef<HTMLButtonElement>();
    render(
      <SettingsNavRow label="值班通知" description="编辑接收人" onPress={pressed}
        isCurrent ref={ref} className="on-call-entry" />,
    );
    const row = screen.getByRole("button", { name: "值班通知", description: "编辑接收人", current: "page" });
    expect(row).toBeInstanceOf(HTMLButtonElement);
    expect(row.getAttribute("type")).toBe("button");
    expect(row).toBe(ref.current);
    expect(row.classList.contains("on-call-entry")).toBe(true);
    expect(row.querySelector("button, a, input, select, textarea, [tabindex]")).toBeNull();
    expect(row.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(screen.getByText("编辑接收人"));
    expect(pressed).toHaveBeenCalledTimes(1);
    expect(pressed.mock.calls[0]?.[0].target).toBe(row);
  });

  it("禁用的导航行不触发按下；没有说明或未选中时不留下对应关联", () => {
    const pressed = vi.fn();
    render(<SettingsNavRow label="备用联系人" onPress={pressed} isDisabled />);
    const row = screen.getByRole("button", { name: "备用联系人", description: "" });
    expect((row as HTMLButtonElement).disabled).toBe(true);
    expect(row.hasAttribute("aria-describedby")).toBe(false);
    expect(row.hasAttribute("aria-current")).toBe(false);
    fireEvent.click(row);
    expect(pressed).not.toHaveBeenCalled();
  });
});
