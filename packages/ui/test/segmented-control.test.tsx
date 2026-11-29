/*
 * SegmentedControl：单选、不能取消、方向键移动、onSelectionChange 给出单个 key。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Segment, SegmentedControl } from "../src/components/segmented-control/segmented-control";

afterEach(cleanup);

const Example = (props: { onChange?: (k: unknown) => void }) => (
  <SegmentedControl aria-label="视图" defaultSelectedKey="list" onSelectionChange={props.onChange}>
    <Segment id="list">列表</Segment>
    <Segment id="board">看板</Segment>
  </SegmentedControl>
);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("SegmentedControl", () => {
  it("读成一组单选按钮，带名称", () => {
    render(<Example />);
    expect(screen.getByRole("radiogroup", { name: "视图" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "列表" }).getAttribute("aria-checked")).toBe("true");
  });

  it("选中另一个时给出单个 key；再按已选中的不会取消", () => {
    const keys: unknown[] = [];
    render(<Example onChange={(k) => keys.push(k)} />);
    press(screen.getByRole("radio", { name: "看板" }));
    expect(keys).toEqual(["board"]);
    press(screen.getByRole("radio", { name: "看板" }));
    expect(screen.getByRole("radio", { name: "看板" }).getAttribute("aria-checked")).toBe("true");
  });

  it("→ 移动焦点", () => {
    render(<Example />);
    const first = screen.getByRole("radio", { name: "列表" });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(screen.getByRole("radio", { name: "看板" }));
  });
});
