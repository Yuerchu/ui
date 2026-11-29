/*
 * Drawer：打开后是有名称和说明的模态对话框；footer 固定在外面；close 函数；Esc 关闭后焦点回到按钮；data-side。
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { DialogTrigger, Drawer } from "../src/components/drawer/drawer";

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
});
