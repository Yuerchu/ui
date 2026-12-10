/*
 * Drawer：打开后是有名称和说明的模态对话框；footer 固定在外面；close 函数；Esc 关闭后焦点回到按钮；data-side。
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { DialogTrigger, Drawer, DrawerHandle } from "../src/components/drawer/drawer";

afterEach(cleanup);

const Example = ({ side }: { side?: "right" | "left" | "bottom" }) => (
  <DialogTrigger>
    <Button>打开</Button>
    <Drawer heading="开票详情" description="INV-20260418" side={side} footer={({ close }) => <button onClick={close}>完成</button>}>
      <p>内容</p>
    </Drawer>
  </DialogTrigger>
);

describe("Drawer", () => {
  it("打开：名称是标题，说明关联到 aria-describedby；footer 在内容区外面", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "打开" }));
    const dialog = screen.getByRole("dialog", { name: "开票详情" });
    expect(document.getElementById(dialog.getAttribute("aria-describedby")!)?.textContent).toBe("INV-20260418");
    const footer = screen.getByRole("button", { name: "完成" }).closest(".ui-drawer__footer");
    expect(footer).toBeTruthy();
    expect(footer?.closest(".ui-drawer__body")).toBeNull();
    expect(document.querySelector(".ui-drawer")?.getAttribute("data-side")).toBe("right");
  });

  it("footer 里的 close 关闭抽屉", () => {
    render(<Example />);
    fireEvent.click(screen.getByRole("button", { name: "打开" }));
    fireEvent.click(screen.getByRole("button", { name: "完成" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("Esc 关闭，焦点回到打开的按钮", async () => {
    render(<Example side="bottom" />);
    const trigger = screen.getByRole("button", { name: "打开" });
    act(() => trigger.focus());
    fireEvent.keyDown(trigger, { key: "Enter" });
    fireEvent.keyUp(trigger, { key: "Enter" });
    const dialog = screen.getByRole("dialog");
    expect(document.querySelector(".ui-drawer")?.getAttribute("data-side")).toBe("bottom");
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.keyUp(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    // React Aria 在下一帧把焦点还回去
    await waitFor(() => expect(document.activeElement).toBe(trigger));
  });

  it("支持 headerActions 与 bodyPadding=\"none\"", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Drawer
          heading="脚本预览"
          bodyPadding="none"
          headerActions={({ close }) => (
            <Button size="sm" variant="secondary" onPress={close}>
              新窗口打开
            </Button>
          )}
        >
          <div>贴边内容</div>
        </Drawer>
      </DialogTrigger>,
    );
    const sheet = document.querySelector(".ui-drawer");
    expect(sheet?.getAttribute("data-body-padding")).toBe("none");
    const actionBtn = screen.getByRole("button", { name: "新窗口打开" });
    expect(actionBtn.closest(".ui-drawer__header-actions")).toBeTruthy();
    fireEvent.click(actionBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("isDirty：关闭按钮、Esc、点击遮罩与把手键盘关闭前都会先弹出确认框", async () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Drawer heading="编辑配置" side="bottom" isDirty>
          <p>有未保存改动</p>
        </Drawer>
      </DialogTrigger>,
    );

    const expectConfirmAndCancel = async () => {
      await screen.findByRole("alertdialog", { name: "放弃未保存的更改？" });
      fireEvent.click(screen.getByRole("button", { name: "继续编辑" }));
      await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
      expect(screen.getByRole("dialog", { name: "编辑配置" })).toBeTruthy();
    };

    // 1. 关闭按钮
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    await expectConfirmAndCancel();

    // 2. Esc 键
    const dialog = screen.getByRole("dialog", { name: "编辑配置" });
    fireEvent.keyDown(dialog, { key: "Escape" });
    fireEvent.keyUp(dialog, { key: "Escape" });
    await expectConfirmAndCancel();

    // 3. 点击遮罩
    const overlay = document.querySelector(".ui-drawer-overlay") as HTMLElement;
    fireEvent.pointerDown(overlay);
    fireEvent.mouseDown(overlay);
    fireEvent.pointerUp(overlay);
    fireEvent.mouseUp(overlay);
    fireEvent.click(overlay);
    await expectConfirmAndCancel();

    // 4. 默认拖动把手键盘 Enter 关闭 → 确认放弃后关闭抽屉
    const handle = screen.getByRole("button", { name: "拖动以关闭" });
    act(() => handle.focus());
    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyUp(handle, { key: "Enter" });
    await screen.findByRole("alertdialog", { name: "放弃未保存的更改？" });
    fireEvent.click(screen.getByRole("button", { name: "放弃修改" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "编辑配置" })).toBeNull());
  });

  it("onBeforeClose 异步拦截：返回 false 阻止关闭，返回 true 放行", async () => {
    let allow = false;
    const onBeforeClose = vi.fn(async () => allow);
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Drawer heading="审批草稿" onBeforeClose={onBeforeClose}>
          <p>正文</p>
        </Drawer>
      </DialogTrigger>,
    );
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    await waitFor(() => expect(onBeforeClose).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("dialog", { name: "审批草稿" })).toBeTruthy();

    allow = true;
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "审批草稿" })).toBeNull());
  });

  it("DrawerHandle：手动放置时隐藏底部抽屉默认把手，并可通过键盘 Enter 关闭", () => {
    render(
      <DialogTrigger defaultOpen>
        <Button>打开</Button>
        <Drawer heading="自定义把手" side="bottom">
          <DrawerHandle aria-label="关闭抽屉把手" />
          <p>正文</p>
        </Drawer>
      </DialogTrigger>,
    );
    expect(document.querySelectorAll(".ui-drawer__handle")).toHaveLength(1);
    const handle = screen.getByRole("button", { name: "关闭抽屉把手" });
    act(() => handle.focus());
    fireEvent.keyDown(handle, { key: "Enter" });
    fireEvent.keyUp(handle, { key: "Enter" });
    expect(screen.queryByRole("dialog", { name: "自定义把手" })).toBeNull();
  });
});
