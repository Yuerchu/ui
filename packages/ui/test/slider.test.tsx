/*
 * Slider：原生 range、方向键、区间的两个滑块名称。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Slider } from "../src/components/slider/slider";

afterEach(cleanup);

describe("Slider", () => {
  it("原生 range，带标签；→ 按 step 增加", () => {
    let value: unknown;
    render(<Slider label="音量" defaultValue={60} step={5} onChange={(v) => (value = v)} />);
    const input = screen.getByRole("slider", { name: "音量" }) as HTMLInputElement;
    expect(input.type).toBe("range");
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(value).toBe(65);
  });

  it("区间：两个滑块各有名称", () => {
    render(<Slider label="价格区间" defaultValue={[200, 800]} maxValue={1000} thumbLabels={["最低价", "最高价"]} />);
    expect(screen.getAllByRole("slider").map((s) => s.getAttribute("aria-label"))).toEqual(["最低价", "最高价"]);
  });
});

describe("Slider 在表单里", () => {
  it("写了 name 时提交表单带上值（单个和区间）", () => {
    const { container } = render(
      <form>
        <Slider label="音量" name="volume" defaultValue={30} />
        <Slider label="价格" name="price" defaultValue={[100, 500]} thumbLabels={["最低价", "最高价"]} maxValue={1000} />
      </form>,
    );
    const data = new FormData(container.querySelector("form")!);
    expect(data.get("volume")).toBe("30");
    expect(data.getAll("price")).toEqual(["100", "500"]);
  });
});

describe("Slider 档位", () => {
  const STOPS = [{ label: "关闭", description: "不思考，直接回答" }, { label: "低" }, { label: "中" }, { label: "最高", description: "最慢，用量最多" }];

  it("值是档位序号，读屏读档位名字，标签右边显示名字；→ 一次一档", () => {
    let value: unknown;
    const { container } = render(<Slider label="思考强度" stops={STOPS} defaultValue={1} onChange={(v) => (value = v)} />);
    const input = screen.getByRole("slider", { name: "思考强度" }) as HTMLInputElement;
    expect(input.min).toBe("0");
    expect(input.max).toBe("3");
    expect(input.getAttribute("aria-valuetext")).toBe("低");
    expect(container.querySelector(".ui-slider__output")!.textContent).toBe("低");
    expect(container.querySelectorAll(".ui-slider__tick")).toHaveLength(4);
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(value).toBe(2);
    expect(input.getAttribute("aria-valuetext")).toBe("中");
  });

  it("档位的说明显示在下面，作为滑块的描述", () => {
    render(<Slider label="思考强度" stops={STOPS} defaultValue={0} />);
    const input = screen.getByRole("slider", { name: "思考强度" });
    const desc = () => document.getElementById(input.getAttribute("aria-describedby")!)!.textContent;
    expect(desc()).toBe("不思考，直接回答");
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "End" });
    expect(desc()).toBe("最慢，用量最多");
    fireEvent.keyDown(input, { key: "ArrowLeft" });
    expect(desc()).toBe("");
  });

  it("emphasizeLast：从别的档位拖到最后一档才播漫过的动画；一开始就在最后一档时直接是漫完的样子", () => {
    const { container, unmount } = render(<Slider label="思考强度" stops={STOPS} emphasizeLast defaultValue={3} />);
    const stops = () => container.querySelector(".ui-slider__stops")!;
    expect(stops().hasAttribute("data-emphasized")).toBe(true);
    expect(stops().hasAttribute("data-entering")).toBe(false);
    const input = screen.getByRole("slider");
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowLeft" });
    expect(stops().hasAttribute("data-emphasized")).toBe(false);
    fireEvent.keyDown(input, { key: "ArrowRight" });
    expect(stops().hasAttribute("data-entering")).toBe(true);
    unmount();
  });

  it("禁用时最后一档不强调", () => {
    const { container } = render(<Slider label="思考强度" stops={STOPS} emphasizeLast defaultValue={3} isDisabled />);
    expect(container.querySelector(".ui-slider__stops")!.hasAttribute("data-emphasized")).toBe(false);
  });
});
