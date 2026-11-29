/*
 * useConfirm：确认得到 true、取消 / Esc 得到 false；onConfirm 失败时保持打开不 resolve；再次调用时上一个按取消处理。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import type { ConfirmOptions } from "../src/components/dialog/dialog";
import { useConfirm } from "../src/components/dialog/dialog";

afterEach(cleanup);

let open: (o: ConfirmOptions) => Promise<boolean>;
function Host() {
  const [confirm, dialog] = useConfirm();
  open = confirm;
  return <>{dialog}</>;
}

const OPTS: ConfirmOptions = { heading: "删除？", confirmLabel: "删除" };

describe("useConfirm", () => {
  it("确认得到 true", async () => {
    render(<Host />);
    let p!: Promise<boolean>;
    act(() => void (p = open(OPTS)));
    expect(screen.getByRole("alertdialog", { name: "删除？" })).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "删除" })));
    await expect(p).resolves.toBe(true);
  });

  it("取消得到 false", async () => {
    render(<Host />);
    let p!: Promise<boolean>;
    act(() => void (p = open(OPTS)));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "取消" })));
    await expect(p).resolves.toBe(false);
  });

  it("Esc 得到 false", async () => {
    render(<Host />);
    let p!: Promise<boolean>;
    act(() => void (p = open(OPTS)));
    await act(async () => void fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" }));
    await expect(p).resolves.toBe(false);
  });

  it("onConfirm 失败：保持打开，不 resolve；之后取消得到 false", async () => {
    render(<Host />);
    let p!: Promise<boolean>;
    let settled = false;
    // jsdom 没有 reportError（AlertDialog 用它上报 onConfirm 的错误）
    const reported: unknown[] = [];
    const original = globalThis.reportError;
    globalThis.reportError = (e: unknown) => void reported.push(e);
    act(() => void (p = open({ ...OPTS, onConfirm: () => Promise.reject(new Error("失败")) })));
    void p.then(() => (settled = true));
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "删除" })));
    expect(settled).toBe(false);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "取消" })));
    await expect(p).resolves.toBe(false);
    expect(reported).toHaveLength(1);
    globalThis.reportError = original;
  });

  it("没答又调用：上一个得到 false", async () => {
    render(<Host />);
    let first!: Promise<boolean>;
    act(() => void (first = open(OPTS)));
    act(() => void open({ heading: "第二个？", confirmLabel: "好" }));
    await expect(first).resolves.toBe(false);
    expect(screen.getByRole("alertdialog", { name: "第二个？" })).toBeTruthy();
  });
});
