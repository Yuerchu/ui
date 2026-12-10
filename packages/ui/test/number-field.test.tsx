/*
 * NumberField：方向键增减、按钮在边界禁用、按格式显示。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { NumberField } from "../src/components/number-field/number-field";

afterEach(cleanup);

describe("NumberField", () => {
  it("↑ 按 step 增加；到最大值时 + 按钮标记 aria-disabled，继续顶撞显示边界提示", () => {
    render(<NumberField label="成员数量" defaultValue={49} minValue={1} maxValue={50} />);
    const input = screen.getByRole("textbox", { name: "成员数量" }) as HTMLInputElement;
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(input.value).toBe("50");
    const increment = screen.getByRole("button", { name: /增加|Increase/ });
    expect(increment.getAttribute("aria-disabled")).toBe("true");
    fireEvent.click(increment);
    expect(screen.getByText("最大 50")).toBeTruthy();
  });

  it("左右分列 − / + 按钮，点击增减并渲染滚轮列", () => {
    render(<NumberField label="数量" defaultValue={9} minValue={0} maxValue={20} />);
    const input = screen.getByRole("textbox", { name: "数量" }) as HTMLInputElement;
    const buttons = screen.getAllByRole("button");
    expect(buttons[0]?.getAttribute("data-side")).toBe("start");
    expect(buttons[1]?.getAttribute("data-side")).toBe("end");
    expect(document.querySelectorAll(".ui-number-field__column")).toHaveLength(1);
    fireEvent.click(buttons[1]!);
    expect(input.value).toBe("10");
    expect(document.querySelectorAll(".ui-number-field__column")).toHaveLength(2);
    fireEvent.click(buttons[0]!);
    expect(input.value).toBe("9");
  });

  it("支持动态函数后缀随数值变化", () => {
    render(<NumberField label="席位" defaultValue={1} minValue={1} suffix={(n) => (n === 1 ? "seat" : "seats")} />);
    expect(document.querySelector(".ui-number-field__affix")?.textContent).toBe("seat");
    fireEvent.click(screen.getByRole("button", { name: /增加|Increase/ }));
    expect(document.querySelector(".ui-number-field__affix")?.textContent).toBe("seats");
  });

  it("加减按钮不在 Tab 顺序里", () => {
    render(<NumberField label="成员数量" defaultValue={5} />);
    for (const b of screen.getAllByRole("button")) expect(b.getAttribute("tabindex")).toBe("-1");
  });

  it("按 formatOptions 和语言格式化", () => {
    render(
      <I18nProvider locale="zh-CN">
        <NumberField label="单价" defaultValue={1299} formatOptions={{ style: "currency", currency: "CNY" }} />
      </I18nProvider>,
    );
    expect((screen.getByRole("textbox", { name: "单价" }) as HTMLInputElement).value).toBe("¥1,299.00");
  });

  it("isScrubbable：拖标签按 4px 一个 step 改值，Shift 快十倍，限制在范围内", () => {
    render(<NumberField label="宽度" isScrubbable defaultValue={100} minValue={0} maxValue={130} />);
    const input = screen.getByRole("textbox", { name: "宽度" }) as HTMLInputElement;
    const handle = document.querySelector<HTMLElement>(".ui-number-field__scrub")!;
    const p = { pointerType: "mouse", pointerId: 1, button: 0 };
    fireEvent.pointerDown(handle, { ...p, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(window, { ...p, clientX: 20, clientY: 0 });
    expect(input.value).toBe("105");
    fireEvent.pointerMove(window, { ...p, clientX: 24, clientY: 0, shiftKey: true });
    expect(input.value).toBe("115");
    fireEvent.pointerMove(window, { ...p, clientX: 400, clientY: 0 });
    expect(input.value).toBe("130");
    fireEvent.pointerUp(window, { ...p, clientX: 400, clientY: 0 });
  });

  it("没开 isScrubbable 或禁用时，标签不能拖", () => {
    render(<NumberField label="宽度" defaultValue={100} />);
    expect(document.querySelector(".ui-number-field__scrub")).toBeNull();
    cleanup();
    render(<NumberField label="宽度" isScrubbable isDisabled defaultValue={100} />);
    expect(document.querySelector(".ui-number-field__scrub")).toBeNull();
  });
});
