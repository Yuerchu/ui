/*
 * Toast：自动消失的规则（带操作、danger 不自动消失）、操作按钮、关闭按钮。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearToasts, toast, toastPromise, ToastRegion, updateToast } from "../src/components/toast/toast";

/** 语气写在提示卡片（.ui-toast）上；alertdialog 是 React Aria 的外壳 */
const toneOf = (dialog: HTMLElement) => dialog.querySelector<HTMLElement>(".ui-toast")?.dataset.tone;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  act(() => clearToasts());
  cleanup();
  vi.useRealTimers();
});

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("Toast", () => {
  it("区域是名为“通知”的 landmark，提示读出标题和说明", () => {
    render(<ToastRegion />);
    act(() => void toast({ title: "已保存", description: "所有修改已同步。" }));
    expect(screen.getByRole("region", { name: "通知" })).toBeTruthy();
    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("已保存");
    expect(dialog.textContent).toContain("所有修改已同步。");
  });

  it("空队列后来收到提示时可按 F6 进入；清空再添加仍可以进入", () => {
    render(<><button type="button">页面操作</button><ToastRegion aria-label="操作反馈" /></>);
    const outside = screen.getByRole("button", { name: "页面操作" });
    for (const title of ["第一次", "第二次"]) {
      act(() => outside.focus());
      act(() => void toast({ title, timeout: 0 }));
      fireEvent.keyDown(outside, { key: "F6" });
      expect(document.activeElement).toBe(screen.getByRole("region", { name: "操作反馈" }));
      act(() => clearToasts());
      expect(document.activeElement).toBe(outside);
    }
    act(() => void toast({ title: "下一条会计时" }));
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("下一条会计时")).toBeNull();
  });

  it("普通提示 5 秒后消失", () => {
    render(<ToastRegion />);
    act(() => void toast({ title: "已保存" }));
    act(() => vi.advanceTimersByTime(4900));
    expect(screen.queryByText("已保存")).toBeTruthy();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("已保存")).toBeNull();
  });

  it("带操作的提示不自动消失；点操作后执行并关闭", () => {
    let undone = false;
    render(<ToastRegion />);
    act(() => void toast({ title: "已归档", action: { label: "撤销", onAction: () => (undone = true) } }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByText("已归档")).toBeTruthy();
    act(() => press(screen.getByRole("button", { name: "撤销" })));
    expect(undone).toBe(true);
    expect(screen.queryByText("已归档")).toBeNull();
  });

  it("danger 提示不自动消失，关闭按钮可以关掉", () => {
    let closed = false;
    render(<ToastRegion />);
    act(() => void toast({ title: "保存失败", tone: "danger", onClose: () => (closed = true) }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByText("保存失败")).toBeTruthy();
    act(() => press(screen.getByRole("button", { name: "关闭" })));
    expect(screen.queryByText("保存失败")).toBeNull();
    expect(closed).toBe(true);
  });

  it("最多同时显示 3 条", () => {
    render(<ToastRegion />);
    act(() => {
      for (let i = 1; i <= 5; i++) toast({ title: `第 ${i} 条`, timeout: 0 });
    });
    expect(screen.getAllByRole("alertdialog")).toHaveLength(3);
  });

  it("同一个 id 原地更新，不叠新的一条；计时重新开始", () => {
    render(<ToastRegion />);
    let a = "";
    let b = "";
    act(() => void (a = toast({ id: "save", title: "保存失败", tone: "warning" })));
    act(() => vi.advanceTimersByTime(4000));
    act(() => void (b = toast({ id: "save", title: "又失败了", tone: "warning" })));
    expect(b).toBe(a);
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    expect(screen.getByRole("alertdialog").textContent).toContain("又失败了");
    // 警告停留 8 秒，从更新那一刻重新算
    act(() => vi.advanceTimersByTime(7000));
    expect(screen.queryByText("又失败了")).toBeTruthy();
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.queryByText("又失败了")).toBeNull();
    // 关掉以后同一个 id 是新的一条
    act(() => void (b = toast({ id: "save", title: "第三次" })));
    expect(b).not.toBe(a);
  });

  it("loading 不自动消失；updateToast 改成 success 后 5 秒消失", () => {
    render(<ToastRegion />);
    let key = "";
    act(() => void (key = toast({ title: "正在导出…", tone: "loading" })));
    act(() => vi.advanceTimersByTime(60_000));
    expect(toneOf(screen.getByRole("alertdialog"))).toBe("loading");
    act(() => updateToast(key, { title: "导出完成", tone: "success" }));
    const dialog = screen.getByRole("alertdialog");
    expect(toneOf(dialog)).toBe("success");
    expect(dialog.textContent).toContain("导出完成");
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("导出完成")).toBeNull();
  });

  it("toastPromise：进行中 → 成功 / 失败，原地变化", async () => {
    render(<ToastRegion />);
    let resolve!: (n: number) => void;
    let reject!: (e: Error) => void;
    act(() => {
      toastPromise(new Promise<number>((r) => (resolve = r)), { loading: "正在导出…", success: (n) => `已导出 ${n} 行`, error: "导出失败" });
      void toastPromise(new Promise<number>((_, r) => (reject = r)), {
        loading: "正在同步…",
        success: "已同步",
        error: (e) => ({ title: "同步失败", description: (e as Error).message }),
      }).catch(() => {});
    });
    expect(screen.getAllByRole("alertdialog").map(toneOf)).toEqual(["loading", "loading"]);
    await act(async () => {
      resolve(42);
      reject(new Error("网络中断"));
    });
    expect(screen.getByText("已导出 42 行").closest<HTMLElement>(".ui-toast")?.dataset.tone).toBe("success");
    expect(screen.getByText("网络中断").closest<HTMLElement>(".ui-toast")?.dataset.tone).toBe("danger");
    expect(screen.getAllByRole("alertdialog")).toHaveLength(2);
  });

  it("toastPromise：提前关掉提示，结果不再显示", async () => {
    render(<ToastRegion />);
    let resolve!: () => void;
    act(() => void toastPromise(new Promise<void>((r) => (resolve = r)), { loading: "正在导出…", success: "导出完成", error: "导出失败" }));
    act(() => press(screen.getByRole("button", { name: "关闭" })));
    await act(async () => resolve());
    expect(screen.queryByText("导出完成")).toBeNull();
  });

  it("模态对话框打开时暂停计时，关掉后继续；悬停时关掉对话框也不提前恢复", () => {
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    document.body.append(dialog);
    render(<ToastRegion />);
    act(() => void toast({ title: "已删除", timeout: 5000, action: { label: "撤销", onAction: () => {} } }));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByText("已删除")).toBeTruthy();
    const region = screen.getByRole("region", { name: "通知" });
    act(() => void fireEvent.pointerEnter(region, { pointerType: "mouse" }));
    act(() => dialog.remove());
    act(() => vi.advanceTimersByTime(0));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.queryByText("已删除")).toBeTruthy();
    act(() => void fireEvent.pointerLeave(region, { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(4900));
    expect(screen.queryByText("已删除")).toBeTruthy();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("已删除")).toBeNull();
  });

  it("悬停时暂停计时，离开后继续", () => {
    render(<ToastRegion />);
    act(() => void toast({ title: "已保存" }));
    const region = screen.getByRole("region", { name: "通知" });
    act(() => vi.advanceTimersByTime(3000));
    act(() => void fireEvent.pointerEnter(region, { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.queryByText("已保存")).toBeTruthy();
    act(() => void fireEvent.pointerLeave(region, { pointerType: "mouse" }));
    act(() => vi.advanceTimersByTime(1900));
    expect(screen.queryByText("已保存")).toBeTruthy();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("已保存")).toBeNull();
  });

  it("标签页切到后台时暂停计时，回来接着倒数；悬停时回到前台也不提前恢复", () => {
    let state: DocumentVisibilityState = "visible";
    const spy = vi.spyOn(document, "visibilityState", "get").mockImplementation(() => state);
    const setVisibility = (next: DocumentVisibilityState) => {
      state = next;
      act(() => void document.dispatchEvent(new Event("visibilitychange")));
    };
    try {
      render(<ToastRegion />);
      act(() => void toast({ title: "已保存" }));
      act(() => vi.advanceTimersByTime(3000));
      setVisibility("hidden");
      act(() => vi.advanceTimersByTime(60_000));
      expect(screen.queryByText("已保存")).toBeTruthy();
      // 悬停着回到前台：仍然暂停
      const region = screen.getByRole("region", { name: "通知" });
      act(() => void fireEvent.pointerEnter(region, { pointerType: "mouse" }));
      setVisibility("visible");
      act(() => vi.advanceTimersByTime(10_000));
      expect(screen.queryByText("已保存")).toBeTruthy();
      act(() => void fireEvent.pointerLeave(region, { pointerType: "mouse" }));
      act(() => vi.advanceTimersByTime(1900));
      expect(screen.queryByText("已保存")).toBeTruthy();
      act(() => vi.advanceTimersByTime(200));
      expect(screen.queryByText("已保存")).toBeNull();
    } finally {
      spy.mockRestore();
    }
  });

  it("警告默认停留 8 秒（比普通提示多给时间读完）", () => {
    render(<ToastRegion />);
    act(() => void toast({ title: "证书快过期了", tone: "warning" }));
    act(() => vi.advanceTimersByTime(7900));
    expect(screen.queryByText("证书快过期了")).toBeTruthy();
    act(() => vi.advanceTimersByTime(200));
    expect(screen.queryByText("证书快过期了")).toBeNull();
  });
});

describe("Toast 进度", () => {
  it("loading 带 progress 时显示进度条，名称是标题，数值文字可以自定义；进度条不在播报的内容里", () => {
    render(<ToastRegion />);
    let key = "";
    act(() => void (key = toast({ title: "正在上传 40 个文件", tone: "loading", progress: 0.25, progressLabel: "10 / 40" })));
    const bar = screen.getByRole("progressbar", { name: "正在上传 40 个文件" });
    expect(bar.getAttribute("aria-valuenow")).toBe("25");
    expect(bar.getAttribute("aria-valuetext")).toBe("10 / 40");
    expect(bar.closest("[role=alert]")).toBeNull();
    act(() => updateToast(key, { progress: 1.4, progressLabel: "40 / 40" }));
    expect(bar.getAttribute("aria-valuenow")).toBe("100");
  });

  it("只改进度不做 View Transition、不重新计时；改别的字段照常过渡", () => {
    const start = vi.fn((fn: () => void) => { fn(); return {}; });
    (document as unknown as { startViewTransition?: unknown }).startViewTransition = start;
    try {
      render(<ToastRegion />);
      let key = "";
      act(() => void (key = toast({ title: "已整理 3 个文件", progress: 0 })));
      start.mockClear();
      act(() => vi.advanceTimersByTime(3000));
      act(() => updateToast(key, { progress: 0.5 }));
      expect(start).not.toHaveBeenCalled();
      // 计时没有重来：总共 5 秒就消失
      act(() => vi.advanceTimersByTime(2100));
      expect(screen.queryByText("已整理 3 个文件")).toBeNull();
      act(() => void (key = toast({ title: "正在同步", tone: "loading", progress: 0 })));
      start.mockClear();
      act(() => updateToast(key, { progress: 0.3, description: "第 3 步，共 10 步" }));
      expect(start).toHaveBeenCalledTimes(1);
    } finally {
      delete (document as unknown as { startViewTransition?: unknown }).startViewTransition;
    }
  });

  it("完成后改成结果：进度条消失，可以带操作，结果按规则停留", () => {
    let opened = false;
    render(<ToastRegion />);
    let key = "";
    act(() => void (key = toast({ title: "正在上传", tone: "loading", progress: 0.9 })));
    act(() => vi.advanceTimersByTime(60_000));
    expect(screen.getByRole("progressbar")).toBeTruthy();
    act(() => updateToast(key, { title: "已上传 40 个文件", tone: "success", action: { label: "查看", onAction: () => (opened = true) } }));
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(toneOf(screen.getByRole("alertdialog"))).toBe("success");
    act(() => vi.advanceTimersByTime(60_000));
    act(() => press(screen.getByRole("button", { name: "查看" })));
    expect(opened).toBe(true);
    expect(screen.queryByText("已上传 40 个文件")).toBeNull();
  });

  it("不是 loading 时不显示进度条；没有 progress 的 loading 仍是转圈", () => {
    render(<ToastRegion />);
    act(() => void toast({ title: "已保存", tone: "success", progress: 0.5 }));
    act(() => void toast({ title: "正在导出", tone: "loading" }));
    // 转圈图标对读屏隐藏；确定进度的进度条一条都没有
    expect(screen.queryAllByRole("progressbar")).toHaveLength(0);
    expect(document.querySelectorAll(".ui-toast__icon .ui-spinner")).toHaveLength(1);
  });
});
