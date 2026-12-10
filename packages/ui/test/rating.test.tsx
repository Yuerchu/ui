import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Rating } from "../src/components/rating/rating";

afterEach(cleanup);

const score = (value: number) => screen.getByRole("radio", { name: `${value} 分，满分 5 分` }) as HTMLInputElement;

describe("Rating", () => {
  it("默认有五个完整命名的整星选项", () => {
    render(<Rating label="服务体验" />);
    expect(screen.getByRole("radiogroup", { name: "服务体验" })).toBeTruthy();
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(score(1).checked).toBe(false);
  });

  it("点击整星更新值和数字展示", () => {
    const onChange = vi.fn();
    render(<Rating label="服务体验" defaultValue={2} onChange={onChange} />);
    expect(score(2).checked).toBe(true);
    fireEvent.click(score(4));
    expect(onChange).toHaveBeenCalledWith(4);
    expect(score(4).checked).toBe(true);
    expect(screen.getByText("4 / 5")).toBeTruthy();
  });

  it("半星选项每次可以选择 0.5 分", () => {
    const onChange = vi.fn();
    render(<Rating label="内容质量" defaultValue={2.5} step={0.5} onChange={onChange} />);
    expect(screen.getAllByRole("radio")).toHaveLength(10);
    expect(score(2.5).checked).toBe(true);
    fireEvent.click(score(3.5));
    expect(onChange).toHaveBeenCalledWith(3.5);
    expect(screen.getByText("3.5 / 5")).toBeTruthy();
  });

  it("悬停半星时实时预览填充与分值，移开后恢复已选值", () => {
    render(<Rating label="内容质量" defaultValue={2.5} step={0.5} />);
    const halfOption = document.querySelectorAll<HTMLElement>(".ui-rating__option[data-half='start']")[3]!;
    fireEvent.pointerEnter(halfOption, { pointerType: "mouse" });
    expect(screen.getByText("3.5 / 5")).toBeTruthy();
    fireEvent.pointerLeave(halfOption, { pointerType: "mouse" });
    expect(screen.getByText("2.5 / 5")).toBeTruthy();
  });

  it("受控时不改自己的展示，等待 props 更新", () => {
    const onChange = vi.fn();
    const view = render(<Rating value={2} onChange={onChange} />);
    fireEvent.click(score(4));
    expect(onChange).toHaveBeenCalledWith(4);
    expect(score(2).checked).toBe(true);
    view.rerender(<Rating value={4} onChange={onChange} />);
    expect(score(4).checked).toBe(true);
  });

  it("清除回到未评分，并回调 0", () => {
    const onChange = vi.fn();
    render(<Rating defaultValue={3} onChange={onChange} allowsClear />);
    fireEvent.click(screen.getByRole("button", { name: "清除评分" }));
    expect(onChange).toHaveBeenCalledWith(0);
    expect(screen.getAllByRole("radio").some((r) => (r as HTMLInputElement).checked)).toBe(false);
    expect(screen.getByText("0 / 5")).toBeTruthy();
  });

  it("只读平均分保留小数，没有单选框", () => {
    render(<Rating label="平均评分" value={4.3} isReadOnly />);
    expect(screen.getByRole("img", { name: "平均评分: 4.3 分，满分 5 分" })).toBeTruthy();
    expect(screen.queryByRole("radio")).toBeNull();
    expect(screen.getByText("4.3 / 5")).toBeTruthy();
  });

  it("禁用评分时单选和清除都不可用", () => {
    const onChange = vi.fn();
    render(<Rating defaultValue={3} allowsClear isDisabled onChange={onChange} />);
    for (const input of screen.getAllByRole("radio")) expect((input as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByRole("button", { name: "清除评分" }).hasAttribute("disabled")).toBe(true);
    fireEvent.click(score(4));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("表单提交的是实际分值", () => {
    const { container } = render(<form><Rating defaultValue={3.5} step={0.5} name="score" /></form>);
    expect(new FormData(container.querySelector("form")!).get("score")).toBe("3.5");
  });

  it("清除后没有选中的表单字段", () => {
    const { container } = render(<form><Rating defaultValue={3} name="score" allowsClear /></form>);
    fireEvent.click(screen.getByRole("button", { name: "清除评分" }));
    expect(new FormData(container.querySelector("form")!).get("score")).toBeNull();
  });

  it("分值夹在 0 和满分之间，不接受无效的总星数", () => {
    const view = render(<Rating value={12} />);
    expect(score(5).checked).toBe(true);
    view.rerender(<Rating value={-2} />);
    expect(screen.getByText("0 / 5")).toBeTruthy();
    for (const maxValue of [0, 11, 2.5]) expect(() => render(<Rating maxValue={maxValue} />)).toThrow();
  });
});
