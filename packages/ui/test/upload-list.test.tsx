/*
 * UploadList：各状态的显示和按钮、状态变化的播报、移除后的焦点。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import type { UploadItem } from "../src/components/upload-list/upload-list";
import { UploadList } from "../src/components/upload-list/upload-list";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const ITEMS: UploadItem[] = [
  { id: "a", name: "a.pdf", size: 2048, status: "uploading", progress: 0.5 },
  { id: "b", name: "b.png", size: 1024, status: "done" },
  { id: "c", name: "c.mov", status: "error", error: "超过 20 MB" },
];

function Controlled({ initial = ITEMS }: { initial?: UploadItem[] }) {
  const [items, setItems] = useState(initial);
  return (
    <>
      <UploadList items={items} onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))} onRetry={() => {}} onCancel={() => {}} />
      <button onClick={() => setItems((all) => all.map((i) => (i.id === "a" ? { ...i, status: "done" } : i)))}>完成 a</button>
      <button onClick={() => setItems((all) => all.map((i) => (i.id === "a" ? { ...i, status: "error", error: "网络中断" } : i)))}>a 失败</button>
    </>
  );
}

describe("UploadList", () => {
  it("每种状态的按钮和说明；按钮名称带文件名", () => {
    render(<Controlled />);
    const list = screen.getByRole("list", { name: "上传的文件" });
    const [a, b, c] = within(list).getAllByRole("listitem");
    expect(within(a!).getByRole("progressbar", { name: "a.pdf 上传进度" }).getAttribute("aria-valuenow")).toBe("50");
    expect(within(a!).getByRole("button", { name: "取消上传 a.pdf" })).toBeTruthy();
    expect(within(a!).queryByRole("button", { name: /移除/ })).toBeNull();
    expect(b!.textContent).toContain("1 KB · 已上传");
    expect(within(c!).getByRole("button", { name: "重试 c.mov" })).toBeTruthy();
    expect(within(c!).getByRole("button", { name: "移除 c.mov" })).toBeTruthy();
    expect(c!.textContent).toContain("超过 20 MB");
  });

  it("没写回调就没有对应按钮", () => {
    render(<UploadList items={ITEMS} />);
    expect(screen.queryAllByRole("button")).toHaveLength(0);
  });

  it("状态变化时播报：完成 polite，失败 assertive 并带原因；第一次渲染不播报", () => {
    render(<Controlled />);
    expect(lastAnnouncement()).toBe("");
    fireEvent.click(screen.getByRole("button", { name: "a 失败" }));
    expect(lastAnnouncement("assertive")).toBe("a.pdf 上传失败：网络中断");
    fireEvent.click(screen.getByRole("button", { name: "完成 a" }));
    expect(lastAnnouncement()).toBe("a.pdf 上传完成");
  });

  it("移除后焦点到同一位置的下一个文件；最后一个时到前一个；全部移除后到列表", () => {
    render(
      <Controlled
        initial={[
          { id: "x", name: "x.txt", status: "done" },
          { id: "y", name: "y.txt", status: "done" },
        ]}
      />,
    );
    act(() => screen.getByRole("button", { name: "移除 x.txt" }).focus());
    fireEvent.click(screen.getByRole("button", { name: "移除 x.txt" }));
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "移除 y.txt" }));
    expect(lastAnnouncement()).toBe("已移除 x.txt");
    fireEvent.click(screen.getByRole("button", { name: "移除 y.txt" }));
    expect(document.activeElement).toBe(screen.getByRole("list", { name: "上传的文件" }));
  });
});
