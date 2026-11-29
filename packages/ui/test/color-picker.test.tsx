import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ColorPicker } from "../src/components/color-picker/color-picker";

const presets = [{ value: "#2563eb", label: "海蓝" }, { value: "#16a34a", label: "草绿" }];
const hex = () => screen.getByRole("textbox", { name: "十六进制颜色" }) as HTMLInputElement;
afterEach(cleanup);

describe("ColorPicker", () => {
  it("以可见标签命名整组，初始值不写回", () => {
    const onChange = vi.fn();
    render(<ColorPicker label="文件夹颜色" defaultValue="#2563eb" onChange={onChange} />);
    expect(screen.getByRole("group", { name: "文件夹颜色" })).toBeTruthy();
    expect(hex().value.toLowerCase()).toBe("#2563eb");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("没有可见标签时有默认读屏名称", () => {
    render(<ColorPicker />);
    expect(screen.getByRole("group", { name: "颜色" })).toBeTruthy();
  });

  it("HEX 输入有效值后同步到颜色状态", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#2563eb" onChange={onChange} />);
    fireEvent.change(hex(), { target: { value: "#dc2626" } });
    fireEvent.blur(hex());
    expect(onChange.mock.calls.at(-1)?.[0].toLowerCase()).toBe("#dc2626");
    expect(hex().value.toLowerCase()).toBe("#dc2626");
  });

  it("无效 HEX 失焦时恢复原色，不把无效内容传给使用方", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#2563eb" onChange={onChange} />);
    fireEvent.change(hex(), { target: { value: "#xyz" } });
    fireEvent.blur(hex());
    expect(hex().value.toLowerCase()).toBe("#2563eb");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("点击预设色同步 HEX 和选中状态", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#2563eb" presets={presets} onChange={onChange} />);
    fireEvent.click(screen.getByRole("option", { name: "草绿" }));
    expect(hex().value.toLowerCase()).toBe("#16a34a");
    expect(onChange.mock.calls.at(-1)?.[0].toLowerCase()).toBe("#16a34a");
    expect(screen.getByRole("option", { name: "草绿" }).getAttribute("aria-selected")).toBe("true");
  });

  it("受控值随 props 更新", () => {
    const view = render(<ColorPicker value="#2563eb" />);
    view.rerender(<ColorPicker value="#dc2626" />);
    expect(hex().value.toLowerCase()).toBe("#dc2626");
  });

  it("色域和色相提供键盘通道，色相方向键能改值", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#2563eb" onChange={onChange} />);
    const sliders = screen.getAllByRole("slider");
    expect(sliders).toHaveLength(2);
    const hue = screen.getByRole("slider", { name: "色相" });
    act(() => hue.focus());
    fireEvent.keyDown(hue, { key: "ArrowRight" });
    expect(onChange).toHaveBeenCalled();
  });

  it("禁用 HEX、所有通道和预设色", () => {
    const onChange = vi.fn();
    render(<ColorPicker defaultValue="#2563eb" presets={presets} isDisabled onChange={onChange} />);
    expect(hex().disabled).toBe(true);
    for (const slider of screen.getAllByRole("slider")) expect((slider as HTMLInputElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("option", { name: "草绿" }));
    expect(onChange).not.toHaveBeenCalled();
  });
});
