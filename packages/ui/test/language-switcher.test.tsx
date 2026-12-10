/*
 * LanguageSwitcher：语言自己的写法 + 当前语言里的名字、同一种语言有几个时带地区、lang 属性、选了写回、当前语言不在列表里时选同一种语言。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "../src/components/language-switcher/language-switcher";
import { UIProvider } from "../src/lib/ui-provider";

afterEach(cleanup);

const open = () => fireEvent.click(screen.getByRole("button", { name: /语言|Language/ }));

describe("LanguageSwitcher", () => {
  it("每种语言用自己的写法，后面附上当前语言里的名字；带 lang", () => {
    render(<LanguageSwitcher locales={["zh-CN", "en-US"]} value="zh-CN" />);
    open();
    const options = screen.getAllByRole("option");
    expect(options.map((o) => o.textContent)).toEqual(["中文", "English · 英语"]);
    expect(within(options[1]!).getByText("English").getAttribute("lang")).toBe("en-US");
  });

  it("同一种语言有几个时带地区（默认 cn-mainland 规范写法，支持切回 standard）", () => {
    const view = render(<LanguageSwitcher locales={["zh-CN", "zh-HK", "zh-TW", "en-US"]} value="zh-CN" />);
    open();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "简体中文",
      "繁體中文（中國香港）",
      "繁體中文（中國台灣）",
      "English · 英语",
    ]);

    view.rerender(
      <UIProvider locale="en-US">
        <LanguageSwitcher locales={["zh-CN", "zh-TW", "en-US"]} value="zh-CN" />
      </UIProvider>,
    );
    open();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "简体中文 · Simplified Chinese",
      "繁體中文（中國台灣） · Traditional Chinese (Taiwan, China)",
      "English",
    ]);

    view.rerender(<LanguageSwitcher locales={["zh-CN", "zh-TW", "en-US"]} value="zh-CN" regionPolicy="standard" />);
    open();
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["中文（中国）", "中文（台灣） · 中文（台湾）", "English · 英语"]);
  });

  it("选了另一种语言时调用 onChange；选当前的不调用", () => {
    const onChange = vi.fn();
    render(<LanguageSwitcher locales={["zh-CN", "en-US"]} value="zh-CN" onChange={onChange} />);
    open();
    fireEvent.click(screen.getByRole("option", { name: /English/ }));
    expect(onChange).toHaveBeenCalledWith("en-US");
    open();
    fireEvent.click(screen.getByRole("option", { name: "中文" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("不写 value 时用 UIProvider 的语言；不在列表里时选同一种语言；英文界面", () => {
    render(
      <UIProvider locale="en-GB">
        <LanguageSwitcher locales={["zh-CN", "en-US"]} />
      </UIProvider>,
    );
    expect(screen.getByRole("button", { name: /Language/ }).textContent).toContain("English");
  });
});
