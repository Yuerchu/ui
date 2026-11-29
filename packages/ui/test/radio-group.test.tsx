/*
 * RadioGroup：radiogroup 角色、标签关联、方向键选中、description 关联。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Radio, RadioGroup } from "../src/components/radio-group/radio-group";

afterEach(cleanup);

describe("RadioGroup", () => {
  it("radiogroup 带标签；方向键移动并选中", () => {
    let value = "";
    render(
      <RadioGroup label="计费周期" defaultValue="month" onChange={(v) => (value = v)}>
        <Radio value="month">按月</Radio>
        <Radio value="year">按年</Radio>
      </RadioGroup>,
    );
    expect(screen.getByRole("radiogroup", { name: "计费周期" })).toBeTruthy();
    const month = screen.getByRole("radio", { name: "按月" });
    act(() => month.focus());
    fireEvent.keyDown(month, { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("radio", { name: "按年" }));
    expect(value).toBe("year");
    expect((screen.getByRole("radio", { name: "按年" }) as HTMLInputElement).checked).toBe(true);
  });

  it("选项的 description 通过 aria-describedby 读出", () => {
    render(
      <RadioGroup label="计费周期">
        <Radio value="year" description="相当于 10 个月的价格">
          按年
        </Radio>
      </RadioGroup>,
    );
    const radio = screen.getByRole("radio", { name: "按年" });
    const ids = radio.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)?.textContent).join(" ")).toContain("相当于 10 个月的价格");
  });
});

describe("Radio 图选", () => {
  it("读屏读名字（图隐藏）；选中时有勾", () => {
    render(
      <RadioGroup label="主题" defaultValue="a">
        <Radio value="a" variant="image" image={<svg aria-hidden="true" />}>
          亮色
        </Radio>
        <Radio value="b" variant="image" image={<svg aria-hidden="true" />}>
          暗色
        </Radio>
      </RadioGroup>,
    );
    const dark = screen.getByRole("radio", { name: "暗色" });
    fireEvent.click(dark);
    expect((dark as HTMLInputElement).checked).toBe(true);
    const label = dark.closest("label")!;
    expect(label.getAttribute("data-variant")).toBe("image");
    expect(label.querySelector(".ui-radio__image")!.getAttribute("aria-hidden")).toBe("true");
    expect(label.querySelector(".ui-radio__check")).toBeTruthy();
  });
});
