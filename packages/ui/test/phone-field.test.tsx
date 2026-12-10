/*
 * PhoneField：三合一拼接控件、旗帜/文字展示配置、可搜索国家选择、按国家分组、E.164 和 isValid、粘贴带区号换国家、离开时校验。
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

  it("支持 countryDisplay（flag / text / both）与自定义 renderFlag", () => {
    const { container, rerender } = render(<PhoneField defaultCountry="CN" countryDisplay="flag" />);
    expect(container.querySelector(".ui-phone-field__trigger-flag svg")).toBeTruthy();
    expect(container.querySelector(".ui-phone-field__trigger-name")).toBeNull();

    rerender(<PhoneField defaultCountry="CN" countryDisplay="text" />);
    expect(container.querySelector(".ui-phone-field__trigger-flag")).toBeNull();
    expect(container.querySelector(".ui-phone-field__trigger-name")?.textContent).toBeTruthy();

    rerender(<PhoneField defaultCountry="CN" countryDisplay="both" renderFlag={(code) => <span data-testid="custom-flag">{code}</span>} />);
    expect(screen.getByTestId("custom-flag").textContent).toBe("CN");
    expect(container.querySelector(".ui-phone-field__trigger-name")).toBeTruthy();
  });

  it("点开国家弹层支持按区号或名称搜索并切换国家", async () => {
    const onChange = vi.fn();
    render(<PhoneField defaultCountry="CN" onChange={onChange} />);
    const trigger = screen.getByRole("button", { name: /国家 \/ 地区/ });
    fireEvent.click(trigger);

    const search = await screen.findByRole("searchbox", { name: "搜索国家或地区" });
    fireEvent.change(search, { target: { value: "+81" } });

    const jpOption = await screen.findByRole("option", { name: /\+81/ });
    fireEvent.click(jpOption);

    expect(screen.getByText("+81")).toBeTruthy();
    expect(onChange).toHaveBeenLastCalledWith({ e164: null, country: "JP", isValid: false });
  });

  it("regionPolicy=cn-mainland 规范港澳台名称并留空 TW/XK 旗帜位，standard 保持原生", async () => {
    const { container, rerender } = render(<PhoneField defaultCountry="TW" countryDisplay="both" />);
    expect(container.querySelector(".ui-phone-field__trigger-name")?.textContent).toBe("中国台湾");
    expect(container.querySelector(".ui-phone-field__flag")).toBeNull();
    // 仅旗帜模式下选中无旗帜地区时触发器回退显示代码
    rerender(<PhoneField defaultCountry="TW" countryDisplay="flag" />);
    expect(container.querySelector(".ui-phone-field__trigger-code")?.textContent).toBe("TW");

    // 弹层中旗帜位留空保持与相邻行对齐
    fireEvent.click(screen.getByRole("button", { name: /国家 \/ 地区/ }));
    const search = await screen.findByRole("searchbox", { name: "搜索国家或地区" });
    fireEvent.change(search, { target: { value: "+886" } });
    const twOption = await screen.findByRole("option", { name: /\+886/ });
    expect(twOption.querySelector("[data-empty-flag]")).toBeTruthy();

    rerender(<PhoneField defaultCountry="TW" countryDisplay="both" regionPolicy="standard" />);
    expect(container.querySelector(".ui-phone-field__flag")).toBeTruthy();

    rerender(<PhoneField defaultCountry="TW" countryDisplay="code" />);
    expect(container.querySelector(".ui-phone-field__trigger-code")?.textContent).toBe("TW");
  });
});
