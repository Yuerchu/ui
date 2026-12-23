/*
 * Dialog / AlertDialog：标题和说明的关联、关闭方式、异步确认。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { AlertDialog, Dialog, DialogTrigger } from "../src/components/dialog/dialog";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("Dialog", () => {
  it("标题和说明分别关联到 aria-labelledby / aria-describedby", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="重命名项目" description="新名称会立即生效。">
          内容
        </Dialog>
      </DialogTrigger>,
    );
    const dialog = screen.getByRole("dialog", { name: "重命名项目" });
    const desc = document.getElementById(dialog.getAttribute("aria-describedby")!);
    expect(desc?.textContent).toBe("新名称会立即生效。");
  });

  it("关闭按钮关闭对话框", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="设置">内容</Dialog>
      </DialogTrigger>,
    );
    press(screen.getByRole("button", { name: "关闭" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Esc 关闭", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="设置">内容</Dialog>
      </DialogTrigger>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.keyUp(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("打开状态通过 axe 扫描", async () => {
    const { baseElement } = render(
      <main>
        <DialogTrigger defaultOpen>
          <Button>打开</Button>
          <Dialog heading="设置" description="说明">
            内容
          </Dialog>
        </DialogTrigger>
      </main>,
    );
    let result: axe.AxeResults | undefined;
    await act(async () => {
      result = await axe.run(baseElement, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    });
    expect(result!.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });

  it("支持 headerActions 与 bodyPadding=\"none\"", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog
          heading="构建日志"
          bodyPadding="none"
          headerActions={({ close }) => (
            <Button size="sm" variant="secondary" onPress={close}>
              导出日志
            </Button>
          )}
        >
          <div>贴边日志</div>
        </Dialog>
      </DialogTrigger>,
    );
    const modal = document.querySelector(".ui-dialog");
    expect(modal?.getAttribute("data-body-padding")).toBe("none");
    const actionBtn = screen.getByRole("button", { name: "导出日志" });
    expect(actionBtn.closest(".ui-dialog__header-actions")).toBeTruthy();
    press(actionBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("支持 mobile=page 与 mobile=sheet，默认 mobile=dialog", () => {
    const { rerender } = render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="默认弹窗">内容</Dialog>
      </DialogTrigger>,
    );
    expect(document.querySelector(".ui-dialog")?.getAttribute("data-mobile")).toBe("dialog");
    expect(document.querySelector(".ui-dialog-overlay")?.getAttribute("data-mobile")).toBe("dialog");

    rerender(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="编辑表单" mobile="page">
          内容
        </Dialog>
      </DialogTrigger>,
    );
    expect(document.querySelector(".ui-dialog")?.getAttribute("data-mobile")).toBe("page");
    expect(document.querySelector(".ui-dialog__icon-back")).toBeTruthy();

    rerender(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Dialog heading="快捷操作" mobile="sheet" footer={<Button>完成</Button>}>
          内容
        </Dialog>
      </DialogTrigger>,
    );
    expect(document.querySelector(".ui-dialog")?.getAttribute("data-mobile")).toBe("sheet");
    expect(document.querySelector(".ui-dialog__content > .ui-dialog__footer")).toBeTruthy();
    expect(document.querySelector(".ui-dialog__body .ui-dialog__footer")).toBeNull();
  });
});

describe("AlertDialog", () => {
  it("说明是元素时外层不是 p，aria-describedby 指向整段；纯文字时仍是 p", () => {
    const errors: unknown[] = [];
    const spy = vi.spyOn(console, "error").mockImplementation((...args) => void errors.push(args));
    const { unmount } = render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <AlertDialog
          heading="删除分支？"
          description={
            <>
              <p>只删除本地分支。</p>
              <ul>
                <li>fix/a</li>
              </ul>
            </>
          }
          confirmLabel="删除"
        />
      </DialogTrigger>,
    );
    const dialog = screen.getByRole("alertdialog");
    const desc = document.getElementById(dialog.getAttribute("aria-describedby")!)!;
    expect(desc.tagName).toBe("DIV");
    expect(desc.textContent).toBe("只删除本地分支。fix/a");
    expect(desc.querySelector("ul")).not.toBeNull();
    spy.mockRestore();
    expect(errors.filter((e) => String(e).includes("cannot be a descendant") || String(e).includes("cannot contain"))).toEqual([]);
    unmount();

    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <AlertDialog heading="删除？" description="无法恢复。" confirmLabel="删除" />
      </DialogTrigger>,
    );
    expect(document.getElementById(screen.getByRole("alertdialog").getAttribute("aria-describedby")!)!.tagName).toBe("P");
  });

  it("role=alertdialog，没有右上角关闭按钮", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>删除</Button>
        <AlertDialog heading="删除项目？" confirmLabel="删除项目" tone="danger" />
      </DialogTrigger>,
    );
    expect(screen.getByRole("alertdialog", { name: "删除项目？" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "关闭" })).toBeNull();
  });

  it("异步确认：等待中按钮带 aria-disabled 状态，完成后关闭", async () => {
    let resolve!: () => void;
    render(
      <DialogTrigger defaultOpen>
        <Button>发布</Button>
        <AlertDialog heading="发布？" confirmLabel="发布" onConfirm={() => new Promise<void>((r) => (resolve = r))} />
      </DialogTrigger>,
    );
    const confirm = screen.getByRole("button", { name: "发布" });
    await act(async () => press(confirm));
    expect(confirm.hasAttribute("data-pending")).toBe(true);
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await act(async () => resolve());
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("确认进行中按 Esc 不会关闭（关掉就看不到结果了），完成后关闭", async () => {
    let resolve!: () => void;
    render(
      <DialogTrigger defaultOpen>
        <Button>删除</Button>
        <AlertDialog heading="删除项目？" confirmLabel="删除" onConfirm={() => new Promise<void>((r) => (resolve = r))} />
      </DialogTrigger>,
    );
    await act(async () => press(screen.getByRole("button", { name: "删除" })));
    const dialog = screen.getByRole("alertdialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.keyUp(dialog, { key: "Escape" });
    expect(screen.getByRole("alertdialog")).toBeTruthy();
    await act(async () => resolve());
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("没有进行中时 Esc 等于取消", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>删除</Button>
        <AlertDialog heading="删除项目？" confirmLabel="删除" />
      </DialogTrigger>,
    );
    const dialog = screen.getByRole("alertdialog");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.keyUp(dialog, { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("确认失败时保持打开，错误交给 reportError 而不是变成未处理的 Promise", async () => {
    const reported: unknown[] = [];
    const original = globalThis.reportError;
    globalThis.reportError = (e) => reported.push(e);
    try {
      render(
        <DialogTrigger defaultOpen>
          <Button>发布</Button>
          <AlertDialog heading="发布？" confirmLabel="发布" onConfirm={() => Promise.reject(new Error("网络错误"))} />
        </DialogTrigger>,
      );
      const confirm = screen.getByRole("button", { name: "发布" });
      await act(async () => press(confirm));
      expect(screen.getByRole("alertdialog")).toBeTruthy();
      expect(confirm.hasAttribute("data-pending")).toBe(false);
      expect(String(reported[0])).toContain("网络错误");
    } finally {
      globalThis.reportError = original;
    }
  });
});
