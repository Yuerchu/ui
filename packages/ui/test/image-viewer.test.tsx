import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ImageViewerImage } from "../src/components/image-viewer/image-viewer";
import { ImageViewer } from "../src/components/image-viewer/image-viewer";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

const images: ImageViewerImage[] = [
  { id: "a", src: "/a.png", alt: "第一张图的描述", title: "a.png" },
  { id: "b", src: "/b.png", alt: "第二张图的描述" },
  { id: "c", src: "/c.png", alt: "第三张图的描述", title: "c.png" },
];
afterEach(() => { cleanup(); vi.restoreAllMocks(); resetAnnouncements(); });

const shown = () => document.querySelector<HTMLImageElement>(".ui-image-viewer__image")!;
const stage = () => document.querySelector<HTMLElement>(".ui-image-viewer__stage")!;
const load = () => fireEvent.load(shown());
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => fireEvent.click(button(name));
const key = (value: string, target: Element = button("关闭")) => fireEvent.keyDown(target, { key: value });
const pointer = (type: "pointerDown" | "pointerMove" | "pointerUp", id: number, x: number, y = 100) =>
  fireEvent[type](stage(), { pointerId: id, pointerType: "touch", button: 0, clientX: x, clientY: y });

describe("ImageViewer", () => {
  it("打开指定图片，标题、计数、播报和相邻预加载正确", () => {
    render(<ImageViewer isOpen images={images} defaultSelectedKey="b" />);
    expect(screen.getByRole("dialog", { name: "第二张图的描述" })).toBeTruthy();
    expect(screen.getByText("2 / 3")).toBeTruthy();
    expect(screen.getByRole("img", { name: "第二张图的描述" }).getAttribute("src")).toBe("/b.png");
    const preload = () => [...document.querySelectorAll(".ui-image-viewer__preload img")].map((node) => node.getAttribute("src"));
    expect(preload()).toEqual(["/a.png", "/c.png"]);
    expect(lastAnnouncement()).toBe("");
    press("下一张");
    expect(lastAnnouncement()).toBe("第 3 张，共 3 张：第三张图的描述");
    expect(preload()).toEqual(["/b.png"]);
  });

  it("加载前图片操作禁用并显示加载状态；失败时显示说明", () => {
    render(<ImageViewer isOpen images={images} />);
    expect(screen.getByRole("progressbar", { name: "正在加载图片" })).toBeTruthy();
    expect(button("放大").hasAttribute("disabled")).toBe(true);
    fireEvent.error(shown());
    expect(screen.getByText("图片加载失败")).toBeTruthy();
    expect(screen.queryByRole("progressbar")).toBeNull();
    expect(button("顺时针旋转 90 度").hasAttribute("disabled")).toBe(true);
  });

  it("缩放有上下限，到达上限时焦点移到缩小", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    expect(button("缩小").hasAttribute("disabled")).toBe(true);
    press("放大");
    expect(button(/当前 150%/)).toBeTruthy();
    expect(shown().style.transform).toContain("scale(1.5)");
    const zoomIn = button("放大");
    act(() => zoomIn.focus());
    press("放大"); press("放大"); press("放大");
    expect(button(/当前 400%/)).toBeTruthy();
    expect(zoomIn.hasAttribute("disabled")).toBe(true);
    expect(document.activeElement).toBe(button("缩小"));
    press(/当前 400%/);
    expect(shown().style.transform).toContain("scale(1)");
  });

  it("旋转累加 90 度，切换图片后还原视图", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    press("顺时针旋转 90 度");
    press("放大");
    expect(shown().style.transform).toContain("rotate(90deg)");
    press("下一张");
    expect(shown().getAttribute("src")).toBe("/b.png");
    expect(shown().style.transform).toBe("translate(0px, 0px) scale(1) rotate(0deg)");
  });

  it("不循环时首尾按钮禁用，到最后一张时焦点移到上一张", () => {
    render(<ImageViewer isOpen images={images} />);
    expect(button("上一张").hasAttribute("disabled")).toBe(true);
    const next = button("下一张");
    act(() => next.focus());
    press("下一张"); press("下一张");
    expect(screen.getByText("3 / 3")).toBeTruthy();
    expect(next.hasAttribute("disabled")).toBe(true);
    expect(document.activeElement).toBe(button("上一张"));
  });

  it("循环时第一张的上一张是最后一张", () => {
    render(<ImageViewer isOpen loop images={images} />);
    press("上一张");
    expect(screen.getByRole("dialog", { name: "c.png" })).toBeTruthy();
  });

  it("受控时只通知，等待 props 决定当前图片", () => {
    const onSelectionChange = vi.fn();
    const view = render(<ImageViewer isOpen images={images} selectedKey="a" onSelectionChange={onSelectionChange} />);
    press("下一张");
    expect(onSelectionChange).toHaveBeenCalledWith("b");
    expect(screen.getByText("1 / 3")).toBeTruthy();
    view.rerender(<ImageViewer isOpen images={images} selectedKey="b" onSelectionChange={onSelectionChange} />);
    expect(screen.getByText("2 / 3")).toBeTruthy();
  });

  it("键盘：方向键切换，放大后方向键不切换；+ − 0 R 操作视图", async () => {
    render(<ImageViewer isOpen images={images} />);
    // 打开后焦点在对话框本身：快捷键必须在这里就生效
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("dialog")));
    key("ArrowRight", document.activeElement!);
    expect(screen.getByText("2 / 3")).toBeTruthy();
    key("ArrowLeft");
    load();
    key("+");
    expect(shown().style.transform).toContain("scale(1.5)");
    key("ArrowRight");
    expect(screen.getByText("1 / 3")).toBeTruthy();
    key("r");
    expect(shown().style.transform).toContain("rotate(90deg)");
    key("-");
    key("0");
    expect(shown().style.transform).toBe("translate(0px, 0px) scale(1) rotate(0deg)");
  });

  it("从右到左的语言里方向键对调", () => {
    render(<I18nProvider locale="ar"><ImageViewer isOpen images={images} /></I18nProvider>);
    fireEvent.keyDown(document.querySelector(".ui-image-viewer__frame")!, { key: "ArrowLeft" });
    expect(document.querySelector(".ui-image-viewer__image")!.getAttribute("src")).toBe("/b.png");
  });

  it("自定义操作拿到当前图片，里面的输入框不被方向键抢走", () => {
    render(<ImageViewer isOpen images={images} actions={(image) => <input aria-label={`备注 ${image.id}`} />} />);
    key("ArrowRight", screen.getByRole("textbox", { name: "备注 a" }));
    expect(screen.getByText("1 / 3")).toBeTruthy();
    press("下一张");
    expect(screen.getByRole("textbox", { name: "备注 b" })).toBeTruthy();
  });

  it("单指水平滑动切换，竖向或距离不足不切换", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    pointer("pointerDown", 1, 300); pointer("pointerUp", 1, 280);
    pointer("pointerDown", 1, 300, 100); pointer("pointerUp", 1, 240, 300);
    expect(screen.getByText("1 / 3")).toBeTruthy();
    pointer("pointerDown", 1, 300); pointer("pointerMove", 1, 200); pointer("pointerUp", 1, 200);
    expect(screen.getByText("2 / 3")).toBeTruthy();
  });

  it("按下后窗口失焦，旧手势不能在松开时切换", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    pointer("pointerDown", 1, 300);
    fireEvent.blur(window);
    pointer("pointerMove", 1, 100); pointer("pointerUp", 1, 100);
    expect(screen.getByText("1 / 3")).toBeTruthy();
  });

  it("两指张开缩放，松开一指后不会误切换", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    pointer("pointerDown", 1, 200); pointer("pointerDown", 2, 300);
    pointer("pointerMove", 2, 400);
    expect(shown().style.transform).toContain("scale(2)");
    pointer("pointerUp", 2, 400);
    pointer("pointerMove", 1, 0); pointer("pointerUp", 1, 0);
    expect(screen.getByText("1 / 3")).toBeTruthy();
  });

  it("两指捏合停在 100% 后剩下一指水平移动，也不会被当成滑动切换", () => {
    render(<ImageViewer isOpen images={images} />);
    load();
    pointer("pointerDown", 1, 200); pointer("pointerDown", 2, 300);
    pointer("pointerMove", 2, 250);
    expect(shown().style.transform).toContain("scale(1)");
    pointer("pointerUp", 2, 250);
    pointer("pointerMove", 1, 0); pointer("pointerUp", 1, 0);
    expect(screen.getByText("1 / 3")).toBeTruthy();
  });

  it("Esc 和关闭按钮通知关闭", () => {
    const onOpenChange = vi.fn();
    const view = render(<ImageViewer isOpen images={images} onOpenChange={onOpenChange} />);
    key("Escape", button("放大"));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    onOpenChange.mockClear();
    view.rerender(<ImageViewer isOpen images={images} onOpenChange={onOpenChange} />);
    press("关闭");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("没有图片时显示说明，不提供切换", () => {
    render(<ImageViewer isOpen images={[]} />);
    expect(screen.getByRole("dialog", { name: "没有可显示的图片" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "下一张" })).toBeNull();
  });
});
