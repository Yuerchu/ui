import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { UploadItem } from "../src/components/upload-list/upload-list";
import { UploadList } from "../src/components/upload-list/upload-list";
import { reorderUploads } from "../src/components/upload-list/upload-list-reorder";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

const items: UploadItem[] = [
  { id: "a", name: "a.jpg", status: "done", size: 1024 },
  { id: "b", name: "b.png", status: "done", size: 2048 },
  { id: "c", name: "c.jpg", status: "done", size: 3072 },
];
afterEach(() => { cleanup(); resetAnnouncements(); vi.restoreAllMocks(); });
const ids = (list: UploadItem[]) => list.map((item) => item.id);

function Editable() {
  const [current, setCurrent] = useState(items);
  return <UploadList items={current} onReorder={setCurrent} markFirstAsCover />;
}

describe("上传排序几何", () => {
  it("移动到前面和后面，保留原始文件对象", () => {
    const next = reorderUploads(items, "a", "c", "after");
    expect(ids(next)).toEqual(["b", "c", "a"]);
    expect(next[2]).toBe(items[0]);
    expect(ids(reorderUploads(items, "c", "a", "before"))).toEqual(["c", "a", "b"]);
    expect(ids(items)).toEqual(["a", "b", "c"]);
  });

  it("无效目标、自身和未改变顺序不触发新数组", () => {
    expect(reorderUploads(items, "a", "a", "after")).toBe(items);
    expect(reorderUploads(items, "a", "missing", "after")).toBe(items);
    expect(reorderUploads(items, "missing", "b", "after")).toBe(items);
    expect(reorderUploads(items, "a", "b", "before")).toBe(items);
  });

  it("上传中的文件不能移动，重排不改上传状态和进度", () => {
    const current: UploadItem[] = [{ ...items[0]!, status: "uploading", progress: 0.4 }, ...items.slice(1)];
    expect(reorderUploads(current, "a", "c", "after")).toBe(current);
    const moved = reorderUploads(current, "c", "a", "before");
    expect(moved[1]).toBe(current[0]);
    expect(moved[1]!.progress).toBe(0.4);
  });
});

describe("UploadList 重排", () => {
  it("键盘下移和上移，焦点跟随文件并播报位置", () => {
    render(<Editable />);
    const handle = screen.getByRole("button", { name: "调整顺序 a.jpg" });
    act(() => handle.focus());
    fireEvent.keyDown(handle, { key: "ArrowDown" });
    expect(screen.getAllByRole("listitem").map((row) => row.getAttribute("data-upload-id"))).toEqual(["b", "a", "c"]);
    expect(document.activeElement).toBe(handle);
    expect(lastAnnouncement()).toBe("a.jpg 已移到第 2 项，共 3 项");
    fireEvent.keyDown(handle, { key: "ArrowUp" });
    expect(screen.getAllByRole("listitem")[0]!.getAttribute("data-upload-id")).toBe("a");
  });

  it("封面跟着第一项变化", () => {
    render(<Editable />);
    expect(within(screen.getAllByRole("listitem")[0]!).getByText("封面")).toBeTruthy();
    fireEvent.keyDown(screen.getByRole("button", { name: "调整顺序 a.jpg" }), { key: "ArrowDown" });
    const first = screen.getAllByRole("listitem")[0]!;
    expect(first.getAttribute("data-upload-id")).toBe("b");
    expect(within(first).getByText("封面")).toBeTruthy();
    expect(screen.getAllByText("封面")).toHaveLength(1);
  });

  it("上下边界不会改变顺序", () => {
    render(<Editable />);
    fireEvent.keyDown(screen.getByRole("button", { name: "调整顺序 a.jpg" }), { key: "ArrowUp" });
    fireEvent.keyDown(screen.getByRole("button", { name: "调整顺序 c.jpg" }), { key: "ArrowDown" });
    expect(screen.getAllByRole("listitem").map((row) => row.getAttribute("data-upload-id"))).toEqual(["a", "b", "c"]);
  });

  it.each(["blur", "Escape", "pointercancel"])("首次移动前 %s 会使旧手势失效", (mode) => {
    const onReorder = vi.fn();
    render(<UploadList items={items} onReorder={onReorder} />);
    screen.getAllByRole("listitem").forEach((row, index) => {
      vi.spyOn(row, "getBoundingClientRect").mockReturnValue({
        x: 0, y: index * 70, top: index * 70, bottom: index * 70 + 60,
        left: 0, right: 400, width: 400, height: 60, toJSON: () => ({}),
      });
    });
    const handle = screen.getByRole("button", { name: "调整顺序 a.jpg" });
    const pointer = { pointerType: "mouse", pointerId: 1, button: 0, clientX: 10 };
    fireEvent.pointerDown(handle, { ...pointer, clientY: 30 });
    if (mode === "blur") fireEvent.blur(window);
    else if (mode === "Escape") fireEvent.keyDown(window, { key: "Escape" });
    else fireEvent.pointerCancel(window, pointer);
    fireEvent.pointerMove(window, { ...pointer, clientY: 200 });
    fireEvent.pointerUp(window, { ...pointer, clientY: 200 });
    expect(onReorder).not.toHaveBeenCalled();
  });

  it("不开排序时没有手柄；上传中的手柄禁用且不标封面", () => {
    const view = render(<UploadList items={items} />);
    expect(screen.queryByRole("button", { name: /调整顺序/ })).toBeNull();
    view.rerender(<UploadList items={[{ ...items[0]!, status: "uploading" }]} onReorder={() => {}} markFirstAsCover />);
    expect(screen.getByRole("button", { name: "调整顺序 a.jpg" }).hasAttribute("disabled")).toBe(true);
    expect(screen.queryByText("封面")).toBeNull();
  });
});
