/*
 * AddressForm：带初始值提交得到完整的值；手机号无效或没选地区时写出错误、焦点移过去、播报，不调用 onSubmit；
 * 保存失败播报；标签和设为默认。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AddressForm } from "../src/components/address-form/address-form";
import type { CascaderNode } from "../src/components/cascader/cascader";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const REGIONS: CascaderNode[] = [{ id: "zj", label: "浙江省", children: [{ id: "hz", label: "杭州市", children: [{ id: "xh", label: "西湖区" }] }] }];
const FILLED = { name: "沈知意", phone: "+8613800138000", region: ["zj", "hz", "xh"], regionLabels: ["浙江省", "杭州市", "西湖区"], detail: "文二西路 218 号", tag: "家", isDefault: false };

const submit = async () => {
  await act(async () => { fireEvent.submit(screen.getByRole("button", { name: "保存地址" }).closest("form")!); });
};

describe("AddressForm", () => {
  it("带初始值提交：完整的值，切换标签和设为默认", async () => {
    const onSubmit = vi.fn();
    render(<AddressForm regions={REGIONS} tags={["家", "公司"]} defaultValue={FILLED} onSubmit={onSubmit} />);
    fireEvent.click(screen.getByRole("radio", { name: "公司" }));
    fireEvent.click(screen.getByRole("switch", { name: "设为默认地址" }));
    await submit();
    expect(onSubmit).toHaveBeenCalledWith({ ...FILLED, tag: "公司", isDefault: true });
    expect(lastAnnouncement()).toBe("地址已保存");
  });

  it("没选地区：写出错误、播报，不调用 onSubmit", async () => {
    const onSubmit = vi.fn();
    render(<AddressForm regions={REGIONS} defaultValue={{ ...FILLED, region: [], regionLabels: [] }} onSubmit={onSubmit} />);
    await submit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.querySelector(".ui-address-form__region .ui-address-form__error")!.textContent).toBe("请选择所在地区");
    expect(lastAnnouncement("assertive")).toBe("请选择所在地区");
  });

  it("没有手机号：手机号的错误优先，焦点移到手机号", async () => {
    const onSubmit = vi.fn();
    render(<AddressForm regions={REGIONS} defaultValue={{ ...FILLED, phone: undefined }} onSubmit={onSubmit} />);
    await submit();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(document.querySelector(".ui-address-form__phone .ui-address-form__error")!.textContent).toBe("请填写正确的手机号");
    expect(document.activeElement).toBe(within(screen.getByRole("group", { name: "手机号" })).getByRole("textbox", { name: "号码" }));
  });

  it("保存失败：播报，保留内容", async () => {
    render(<AddressForm regions={REGIONS} defaultValue={FILLED} onSubmit={() => false} onCancel={() => {}} />);
    await submit();
    expect(lastAnnouncement("assertive")).toBe("保存失败，请重试");
    expect((screen.getByRole("textbox", { name: /收货人/ }) as HTMLInputElement).value).toBe("沈知意");
    expect(screen.getByRole("button", { name: "取消" })).toBeTruthy();
  });
});
