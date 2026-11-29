import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Carousel } from "../src/components/carousel/carousel";

const slides = [
  { id: "a", label: "第一张", children: <a href="#a">内容 A</a> },
  { id: "b", label: "第二张", children: <a href="#b">内容 B</a> },
  { id: "c", label: "第三张", children: <a href="#c">内容 C</a> },
];
afterEach(() => { cleanup(); vi.useRealTimers(); delete document.documentElement.dataset.motion; });
const next = () => fireEvent.click(screen.getByRole("button", { name: "下一张" }));

describe("Carousel", () => {
  it("只暴露当前幻灯片，名称含序号和总数", () => {
    render(<Carousel aria-label="推荐" slides={slides} />);
    expect(screen.getByRole("region", { name: "推荐" }).getAttribute("aria-roledescription")).toBe("轮播");
    expect(screen.getByRole("group", { name: "第 1 张，共 3 张：第一张" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "内容 B" })).toBeNull();
  });

  it("前后箭头循环，页码按钮切到对应内容", () => {
    render(<Carousel slides={slides} />);
    fireEvent.click(screen.getByRole("button", { name: "上一张" }));
    expect(screen.getByRole("link", { name: "内容 C" })).toBeTruthy();
    next();
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "显示第 2 张" }));
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
  });

  it("不循环时首尾箭头禁用", () => {
    render(<Carousel slides={slides} loop={false} />);
    expect(screen.getByRole("button", { name: "上一张" }).hasAttribute("disabled")).toBe(true);
    next(); next();
    expect(screen.getByRole("button", { name: "下一张" }).hasAttribute("disabled")).toBe(true);
  });

  it("受控时通知父组件，并等待 props 决定当前项", () => {
    const onSelectionChange = vi.fn();
    const view = render(<Carousel slides={slides} selectedKey="a" onSelectionChange={onSelectionChange} />);
    next();
    expect(onSelectionChange).toHaveBeenCalledWith("b");
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
    view.rerender(<Carousel slides={slides} selectedKey="b" />);
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
  });

  it("隐藏项保留 DOM，翻回来仍是原节点", () => {
    const { container } = render(<Carousel slides={slides} />);
    const first = container.querySelector('a[href="#a"]');
    next();
    expect(container.querySelector('a[href="#a"]')).toBe(first);
    expect(first?.closest("[hidden]")).not.toBeNull();
  });

  it("默认没有自动播放，也没有播放按钮", () => {
    vi.useFakeTimers();
    render(<Carousel slides={slides} />);
    act(() => vi.advanceTimersByTime(15000));
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "暂停自动播放" })).toBeNull();
  });

  it("自动播放定时翻页，暂停后不再变化", () => {
    vi.useFakeTimers();
    render(<Carousel slides={slides} autoPlay interval={1000} />);
    act(() => vi.advanceTimersByTime(1001));
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "暂停自动播放" }));
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
  });

  it("焦点进入后停止，不会在移开焦点时自行恢复", () => {
    vi.useFakeTimers();
    render(<Carousel slides={slides} autoPlay interval={1000} />);
    act(() => screen.getByRole("link", { name: "内容 A" }).focus());
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
    act(() => screen.getByRole("link", { name: "内容 A" }).blur());
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
  });

  it("减弱模式不自动翻页，手动仍可用", () => {
    document.documentElement.dataset.motion = "reduced";
    vi.useFakeTimers();
    render(<Carousel slides={slides} autoPlay interval={1000} />);
    act(() => vi.advanceTimersByTime(3000));
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
    next();
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
  });

  it("动态开启 autoPlay 后按间隔开始翻页", () => {
    vi.useFakeTimers();
    const view = render(<Carousel slides={slides} autoPlay={false} interval={1000} />);
    view.rerender(<Carousel slides={slides} autoPlay interval={1000} />);
    act(() => vi.advanceTimersByTime(1100));
    expect(screen.getByRole("link", { name: "内容 B" })).toBeTruthy();
  });

  it("首次移动前失焦，旧手势不能在回来后继续提交", () => {
    render(<Carousel slides={slides} />);
    const viewport = document.querySelector(".ui-carousel__viewport")!;
    const pointer = { pointerId: 1, pointerType: "mouse", button: 0, clientY: 20 };
    fireEvent.pointerDown(viewport, { ...pointer, clientX: 200 });
    fireEvent.blur(window);
    fireEvent.pointerMove(window, { ...pointer, clientX: 40 });
    fireEvent.pointerUp(window, { ...pointer, clientX: 40 });
    expect(screen.getByRole("link", { name: "内容 A" })).toBeTruthy();
  });

  it.each(["", "plaintext-only", "true"] as const)("不在 contenteditable=%s 编辑区上启动拖动", (editable) => {
    const initial = {
      id: "a", label: "编辑器",
      children: <div ref={(node) => { node?.setAttribute("contenteditable", editable); }} suppressContentEditableWarning>可编辑内容</div>,
    };
    render(<Carousel slides={[initial, slides[1]!]} />);
    const element = screen.getByText("可编辑内容");
    const pointer = { pointerId: 1, pointerType: "mouse", button: 0, clientY: 20 };
    fireEvent.pointerDown(element, { ...pointer, clientX: 200 });
    fireEvent.pointerMove(window, { ...pointer, clientX: 40 });
    fireEvent.pointerUp(window, { ...pointer, clientX: 40 });
    expect(screen.getByText("可编辑内容").closest("[hidden]")).toBeNull();
  });

  it("无内容和单张内容不会提供无效翻页", () => {
    const view = render(<Carousel slides={[]} />);
    expect(screen.getByText("暂无内容")).toBeTruthy();
    view.rerender(<Carousel slides={slides.slice(0, 1)} />);
    const region = screen.getByRole("region");
    expect(within(region).getByRole("button", { name: "下一张" }).hasAttribute("disabled")).toBe(true);
    expect(within(region).getByRole("button", { name: "上一张" }).hasAttribute("disabled")).toBe(true);
  });
});
