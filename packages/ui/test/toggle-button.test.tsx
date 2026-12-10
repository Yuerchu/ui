import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PanelLeftIcon } from "../src/lib/icons";
import { ToggleButton } from "../src/components/toggle-button/toggle-button";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

// jsdom 无法更新 NumberFlow 自定义元素；真实数字动画由浏览器测试覆盖。
vi.mock("@number-flow/react", () => ({ default: ({ value }: { value: number }) => <span>{value}</span> }));

afterEach(() => { cleanup(); resetAnnouncements(); });
const description = () => (button().getAttribute("aria-describedby") ?? "").split(" ")
  .map((id) => document.getElementById(id)?.textContent).find((text) => text?.startsWith("共 ")) ?? null;
const button = () => screen.getByRole("button", { name: "点赞" });
const press = async () => { await act(async () => { fireEvent.click(button()); }); };

function deferred() {
  let finish: (result: boolean) => void = () => {};
  const promise = new Promise<boolean>((resolve) => { finish = resolve; });
  return { promise, finish: (result: boolean) => finish(result) };
}

describe("ToggleButton", () => {
  it("本地切换 aria-pressed，并增加和减少总数", async () => {
    const onChange = vi.fn();
    render(<ToggleButton defaultCount={10} onChange={onChange}>点赞</ToggleButton>);
    expect(button().getAttribute("aria-pressed")).toBe("false");
    await press();
    expect(button().getAttribute("aria-pressed")).toBe("true");
    expect(description()).toBe("共 11 次");
    expect(onChange).toHaveBeenLastCalledWith(true, 11);
    await press();
    expect(onChange).toHaveBeenLastCalledWith(false, 10);
  });

  it("保存前先更新状态和计数", async () => {
    const saving = deferred();
    render(<ToggleButton defaultCount={5} onCommit={() => saving.promise}>点赞</ToggleButton>);
    fireEvent.click(button());
    expect(button().getAttribute("aria-pressed")).toBe("true");
    expect(description()).toBe("共 6 次");
    expect(button().hasAttribute("data-pending")).toBe(true);
    await act(async () => saving.finish(true));
    expect(button().getAttribute("aria-pressed")).toBe("true");
  });

  it("保存失败把选中和总数一起回滚，不通知成功回调", async () => {
    const saving = deferred();
    const onChange = vi.fn();
    render(<ToggleButton defaultCount={5} onCommit={() => saving.promise} onChange={onChange}>点赞</ToggleButton>);
    fireEvent.click(button());
    expect(button().getAttribute("aria-pressed")).toBe("true");
    await act(async () => saving.finish(false));
    expect(button().getAttribute("aria-pressed")).toBe("false");
    expect(description()).toBe("共 5 次");
    expect(onChange).not.toHaveBeenCalled();
    expect(lastAnnouncement("assertive")).toBe("更新失败，已恢复原来的状态");
  });

  it("抛错也回滚，取消已选状态失败时恢复已选", async () => {
    render(<ToggleButton defaultSelected defaultCount={5} onCommit={() => { throw new Error("offline"); }}>点赞</ToggleButton>);
    await press();
    expect(button().getAttribute("aria-pressed")).toBe("true");
    expect(description()).toBe("共 5 次");
  });

  it("同一帧和保存期间重复点击都只发一次", async () => {
    const saving = deferred();
    const onCommit = vi.fn(() => saving.promise);
    render(<ToggleButton defaultCount={5} onCommit={onCommit}>点赞</ToggleButton>);
    act(() => { fireEvent.click(button()); fireEvent.click(button()); });
    expect(onCommit).toHaveBeenCalledTimes(1);
    await act(async () => saving.finish(true));
  });

  it("受控时乐观展示，提交后以父组件给的状态为准", async () => {
    const saving = deferred();
    const onChange = vi.fn();
    const view = render(<ToggleButton isSelected={false} count={2} onCommit={() => saving.promise} onChange={onChange}>点赞</ToggleButton>);
    fireEvent.click(button());
    expect(button().getAttribute("aria-pressed")).toBe("true");
    await act(async () => saving.finish(true));
    expect(onChange).toHaveBeenCalledWith(true, 3);
    view.rerender(<ToggleButton isSelected count={3} onChange={onChange}>点赞</ToggleButton>);
    expect(button().getAttribute("aria-pressed")).toBe("true");
    expect(description()).toBe("共 3 次");
  });

  it("没有数字时不渲染计数，回调计数为 null", async () => {
    const onChange = vi.fn();
    render(<ToggleButton onChange={onChange}>点赞</ToggleButton>);
    await press();
    expect(document.querySelector(".ui-toggle-button__count")).toBeNull();
    expect(onChange).toHaveBeenCalledWith(true, null);
  });

  it("总数为零时取消不会变为负数", async () => {
    render(<ToggleButton defaultSelected defaultCount={0}>点赞</ToggleButton>);
    await press();
    expect(description()).toBe("共 0 次");
  });

  it("禁用时不切换、不保存", async () => {
    const onCommit = vi.fn();
    render(<ToggleButton isDisabled onCommit={onCommit}>点赞</ToggleButton>);
    await press();
    expect(button().getAttribute("aria-pressed")).toBe("false");
    expect(onCommit).not.toHaveBeenCalled();
  });

  it("卸载后迟到的保存结果不调用 onChange", async () => {
    const saving = deferred();
    const onChange = vi.fn();
    const view = render(<ToggleButton onCommit={() => saving.promise} onChange={onChange}>点赞</ToggleButton>);
    fireEvent.click(button());
    view.unmount();
    await act(async () => saving.finish(true));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("纯图标开关：渲染为方形图标按钮（data-icon-only）并正确切换 aria-pressed", async () => {
    const onChange = vi.fn();
    render(<ToggleButton variant="ghost" size="sm" icon={<PanelLeftIcon />} aria-label="显示变更面板" onChange={onChange} />);
    const btn = screen.getByRole("button", { name: "显示变更面板" });
    expect(btn.hasAttribute("data-icon-only")).toBe(true);
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    expect(btn.getAttribute("data-variant")).toBe("ghost");
    await act(async () => {
      fireEvent.click(btn);
    });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    expect(btn.getAttribute("data-variant")).toBe("primary");
    expect(onChange).toHaveBeenCalledWith(true, null);
  });
});
