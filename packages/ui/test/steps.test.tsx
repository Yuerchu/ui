/*
 * Steps：有序列表、aria-current、每一步的状态文字；已完成的步骤在写了 onStepPress 时可以点；出错的状态。
 */
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Steps } from "../src/components/steps/steps";

afterEach(cleanup);

const ITEMS = [{ label: "选择套餐" }, { label: "填写信息" }, { label: "付款", isError: true }, { label: "完成" }];

describe("Steps", () => {
  it("有序列表；当前步骤 aria-current；状态写成文字", () => {
    render(<Steps items={ITEMS} current={1} />);
    const items = within(screen.getByRole("list", { name: "步骤" })).getAllByRole("listitem");
    expect(items.map((li) => li.getAttribute("aria-current"))).toEqual([null, "step", null, null]);
    // 已完成、出错的标记是图标（读屏隐藏），未开始、当前的是数字（也对读屏隐藏，这里 textContent 会带上）
    expect(items.map((li) => li.textContent)).toEqual(["选择套餐（已完成）", "2填写信息（当前步骤）", "付款（出错）", "4完成（未开始）"]);
  });

  it("写了 onStepPress：只有已完成的步骤是按钮", () => {
    const onStepPress = vi.fn();
    render(<Steps items={ITEMS} current={2} onStepPress={onStepPress} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    fireEvent.click(buttons[0]!);
    expect(onStepPress).toHaveBeenCalledWith(0);
  });

  it("没写 onStepPress：没有按钮", () => {
    render(<Steps items={ITEMS} current={3} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });
});
