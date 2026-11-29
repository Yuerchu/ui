/*
 * InlineEdit：开始编辑的几种方式（点击全选、F2 光标在末尾、打字替换）、Enter 保存 / Esc 取消、校验不通过保持编辑并播报、
 * 异步保存失败、焦点离开时保存但校验失败不抢焦点。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InlineEdit } from "../src/components/inline-edit/inline-edit";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

function Demo(props: { onCommit?: (v: string) => void | Promise<void>; validate?: (v: string) => string | null }) {
  const [v, setV] = useState("shenql-main");
  return (
    <InlineEdit
      aria-label="员工账号"
      value={v}
      validate={props.validate}
      onCommit={async (next) => {
        await props.onCommit?.(next);
        setV(next);
      }}
    />
  );
}
const input = () => screen.getByRole("textbox", { name: "员工账号" }) as HTMLInputElement;

describe("InlineEdit", () => {
  it("显示态是按钮，名称带上字段名；空值显示占位文字", () => {
    render(<InlineEdit aria-label="备注" defaultValue="" />);
    expect(screen.getByRole("button", { name: /^未填写\s*，编辑备注$/ })).toBeTruthy();
  });

  it("点击开始编辑并全选；Enter 保存，焦点回到按钮", async () => {
    const onCommit = vi.fn();
    render(<Demo onCommit={onCommit} />);
    fireEvent.click(screen.getByRole("button"));
    expect(document.activeElement).toBe(input());
    expect([input().selectionStart, input().selectionEnd]).toEqual([0, 11]);
    fireEvent.change(input(), { target: { value: "shenql-test" } });
    await act(async () => fireEvent.keyDown(input(), { key: "Enter" }));
    expect(onCommit).toHaveBeenCalledWith("shenql-test");
    const button = screen.getByRole("button", { name: /shenql-test/ });
    expect(document.activeElement).toBe(button);
  });

  it("F2 光标在末尾；直接打字替换原文字；Esc 取消恢复原值", () => {
    render(<Demo />);
    fireEvent.keyDown(screen.getByRole("button"), { key: "F2" });
    expect(input().selectionStart).toBe(11);
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.keyDown(screen.getByRole("button"), { key: "x" });
    expect(input().value).toBe("x");
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(screen.getByRole("button").textContent).toContain("shenql-main");
  });

  it("值没变时不调用 onCommit", async () => {
    const onCommit = vi.fn();
    render(<Demo onCommit={onCommit} />);
    fireEvent.click(screen.getByRole("button"));
    await act(async () => fireEvent.keyDown(input(), { key: "Enter" }));
    expect(onCommit).not.toHaveBeenCalled();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("校验不通过：保持编辑，错误和输入框关联，播报", async () => {
    resetAnnouncements();
    const onCommit = vi.fn();
    render(<Demo onCommit={onCommit} validate={(v) => (v === "" ? "不能为空" : null)} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(input(), { target: { value: "" } });
    await act(async () => fireEvent.keyDown(input(), { key: "Enter" }));
    expect(onCommit).not.toHaveBeenCalled();
    expect(input().getAttribute("aria-invalid")).toBe("true");
    expect(input().getAttribute("aria-describedby")).toBeTruthy();
    expect(screen.getByText("不能为空")).toBeTruthy();
    expect(lastAnnouncement("assertive")).toBe("员工账号：不能为空");
  });

  it("异步保存失败：保持编辑，显示错误的 message", async () => {
    render(<Demo onCommit={() => Promise.reject(new Error("网络连接中断"))} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.change(input(), { target: { value: "新名字" } });
    await act(async () => fireEvent.keyDown(input(), { key: "Enter" }));
    expect(screen.getByText("网络连接中断")).toBeTruthy();
    expect(input().value).toBe("新名字");
  });

  it("焦点离开时保存；校验不通过时输入框留着，但不把焦点拉回来", async () => {
    render(
      <>
        <Demo validate={(v) => (v === "" ? "不能为空" : null)} />
        <button type="button">别处</button>
      </>,
    );
    fireEvent.click(screen.getByRole("button", { name: /编辑员工账号/ }));
    fireEvent.change(input(), { target: { value: "" } });
    const other = screen.getByRole("button", { name: "别处" });
    await act(async () => {
      other.focus();
      fireEvent.blur(input(), { relatedTarget: other });
    });
    expect(screen.getByText("不能为空")).toBeTruthy();
    expect(document.activeElement).toBe(other);
  });

  it("禁用时不能编辑", () => {
    render(<InlineEdit aria-label="编号" defaultValue="prj_0042" isDisabled />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});

describe("InlineEdit 编辑器", () => {
  it("number：显示按 formatOptions 格式化，空值显示占位", () => {
    const { rerender } = render(<InlineEdit aria-label="预算" type="number" value="12800" formatOptions={{ style: "currency", currency: "CNY" }} />);
    expect(screen.getByRole("button").textContent).toContain("¥12,800.00");
    rerender(<InlineEdit aria-label="预算" type="number" value="" />);
    expect(screen.getByRole("button").textContent).toContain("未填写");
  });

  it("select：显示选项文字；直接打字不开始编辑", () => {
    render(<InlineEdit aria-label="状态" type="select" value="doing" options={[{ id: "doing", label: "进行中" }]} />);
    const button = screen.getByRole("button");
    expect(button.textContent).toContain("进行中");
    act(() => button.focus());
    fireEvent.keyDown(button, { key: "a" });
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("number：直接打字只接受数字", () => {
    render(<InlineEdit aria-label="预算" type="number" value="5" />);
    const button = screen.getByRole("button");
    act(() => button.focus());
    fireEvent.keyDown(button, { key: "x" });
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.keyDown(button, { key: "7" });
    expect(screen.getByRole("textbox", { name: "预算" })).toBeTruthy();
  });
});
