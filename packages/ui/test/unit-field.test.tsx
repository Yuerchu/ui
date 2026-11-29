import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UnitField } from "../src/components/unit-field/unit-field";

const units = [
  { id: "b", label: "B", factor: 1 },
  { id: "kib", label: "KiB", factor: 1024 },
];
const field = () => screen.getByRole("textbox", { name: "文件大小" }) as HTMLInputElement;
const select = () => screen.getByRole("button", { name: /单位/ });
const choose = (label: string) => {
  const trigger = select();
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  fireEvent.keyUp(trigger, { key: "ArrowDown" });
  fireEvent.click(screen.getByRole("option", { name: label }));
};
afterEach(cleanup);

describe("UnitField", () => {
  it("按默认单位显示基础值，不在第一次渲染时写回", () => {
    const onChange = vi.fn();
    render(<UnitField label="文件大小" units={units} defaultValue={1536} defaultUnit="kib" onChange={onChange} />);
    expect(field().value).toBe("1.5");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("切换单位只改显示，不改变实际值", () => {
    const onChange = vi.fn();
    const onUnitChange = vi.fn();
    render(
      <UnitField label="文件大小" units={units} defaultValue={1536} defaultUnit="kib"
        onChange={onChange} onUnitChange={onUnitChange} />,
    );
    choose("B");
    expect(field().value.replaceAll(",", "")).toBe("1536");
    expect(onChange).not.toHaveBeenCalled();
    expect(onUnitChange).toHaveBeenCalledWith("b");
    choose("KiB");
    expect(field().value).toBe("1.5");
    expect(onChange).not.toHaveBeenCalled();
  });

  it("编辑后返回基础值，而不是显示值", () => {
    const onChange = vi.fn();
    render(<UnitField label="文件大小" units={units} defaultValue={1024} defaultUnit="kib" onChange={onChange} />);
    fireEvent.change(field(), { target: { value: "2.5" } });
    fireEvent.blur(field());
    expect(onChange).toHaveBeenCalledWith(2560);
    expect(field().value).toBe("2.5");
  });

  it("方向键以基础单位的 step 增减，不以显示单位增减", () => {
    const onChange = vi.fn();
    render(
      <UnitField label="文件大小" units={units} defaultValue={1024} defaultUnit="kib"
        step={512} onChange={onChange} />,
    );
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "ArrowUp" });
    expect(field().value).toBe("1.5");
    expect(onChange).toHaveBeenCalledWith(1536);
  });

  it("0 不等于未填写，清空后返回 null", () => {
    const onChange = vi.fn();
    render(<UnitField label="文件大小" units={units} defaultValue={0} onChange={onChange} />);
    expect(field().value).toBe("0");
    fireEvent.change(field(), { target: { value: "" } });
    fireEvent.blur(field());
    expect(onChange).toHaveBeenCalledWith(null);
    expect(field().value).toBe("");
  });

  it("受控值和受控单位都从 props 更新", () => {
    const view = render(<UnitField label="文件大小" units={units} value={1024} unit="kib" />);
    expect(field().value).toBe("1");
    view.rerender(<UnitField label="文件大小" units={units} value={2048} unit="b" />);
    expect(field().value.replaceAll(",", "")).toBe("2048");
    view.rerender(<UnitField label="文件大小" units={units} value={null} unit="kib" />);
    expect(field().value).toBe("");
  });

  it("最大值换算到当前单位，超出时夹到边界", () => {
    const onChange = vi.fn();
    render(
      <UnitField label="文件大小" units={units} defaultValue={1024} defaultUnit="kib"
        maxValue={2048} onChange={onChange} />,
    );
    fireEvent.change(field(), { target: { value: "5" } });
    fireEvent.blur(field());
    expect(field().value).toBe("2");
    expect(onChange).toHaveBeenCalledWith(2048);
  });

  it("超出范围的受控值标成无效，显示范围错误", () => {
    render(<UnitField label="文件大小" units={units} value={4096} defaultUnit="kib" maxValue={2048} />);
    expect(field().getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("不能大于最大值")).toBeTruthy();
  });

  it("禁用和只读都阻止切换单位", () => {
    const view = render(<UnitField label="文件大小" units={units} isDisabled />);
    expect(field().disabled).toBe(true);
    expect(select().hasAttribute("disabled")).toBe(true);
    view.rerender(<UnitField label="文件大小" units={units} isReadOnly />);
    expect(field().readOnly).toBe(true);
    expect(select().hasAttribute("disabled")).toBe(true);
  });

  it("不接受零、负数、非有限的单位比例，也不接受重复 id", () => {
    for (const factor of [0, -1, Infinity, NaN]) {
      expect(() => render(<UnitField label="文件大小" units={[{ id: "x", label: "X", factor }]} />)).toThrow();
    }
    expect(() => render(<UnitField label="文件大小" units={[]} />)).toThrow();
    expect(() => render(<UnitField label="文件大小" units={[units[0]!, units[0]!]} />)).toThrow();
  });
});
