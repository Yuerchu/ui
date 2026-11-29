/*
 * PathBar：导航、当前位置、折叠中间几级、子文件夹下拉、输入路径。拖放在浏览器测试里测。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PathBar } from "../src/components/path-bar/path-bar";

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const segments = ["我的文件", "项目", "设计", "2026", "第四季度", "新品发布"].map((label, i) => ({ id: `s${i}`, label }));
const press = (el: HTMLElement) => { fireEvent.keyDown(el, { key: "Enter" }); fireEvent.keyUp(el, { key: "Enter" }); };

/** 每一级量出来 100px 宽（"…" 那一项 40px），路径栏内部可用宽度 available */
function layout(available: number) {
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    const width = this.closest(".ui-path-bar__measure") ? (this.querySelector(".ui-path-bar__more-measure") ? 40 : 100) : 0;
    return { x: 0, y: 0, left: 0, top: 0, right: width, bottom: 20, width, height: 20, toJSON: () => ({}) } as DOMRect;
  });
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(function (this: HTMLElement) {
    return this.classList.contains("ui-path-bar__list") ? available : 0;
  });
}

describe("PathBar", () => {
  it("名为“路径”的 nav，当前位置带 aria-current；点某一级导航", () => {
    layout(10_000);
    const onNavigate = vi.fn();
    render(<PathBar segments={segments} onNavigate={onNavigate} />);
    const nav = screen.getByRole("navigation", { name: "路径" });
    const items = within(nav).getAllByRole("button");
    expect(items.map((b) => b.textContent)).toEqual(segments.map((s) => s.label));
    expect(items.at(-1)!.getAttribute("aria-current")).toBe("location");
    fireEvent.click(items[1]!);
    expect(onNavigate).toHaveBeenCalledWith("s1");
    expect(screen.queryByRole("button", { name: "编辑路径" })).toBeNull();
  });

  it("放不下时中间几级折叠进“…”，保留第一级和离当前位置最近的几级", async () => {
    // 6 级 × 100 = 600；可用 350：第一级 100 + 当前 100 + "…" 40 = 240，还能放 1 级
    layout(350);
    const onNavigate = vi.fn();
    render(<PathBar segments={segments} onNavigate={onNavigate} />);
    const nav = screen.getByRole("navigation", { name: "路径" });
    await waitFor(() => expect(within(nav).getByRole("button", { name: "显示其余 3 级" })).toBeTruthy());
    expect(within(nav).getAllByRole("button").filter((b) => b.classList.contains("ui-path-bar__segment")).map((b) => b.textContent))
      .toEqual(["我的文件", "第四季度", "新品发布"]);
    press(within(nav).getByRole("button", { name: "显示其余 3 级" }));
    const menu = await screen.findByRole("menu");
    expect(within(menu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["项目", "设计", "2026"]);
    press(within(menu).getByRole("menuitem", { name: "设计" }));
    expect(onNavigate).toHaveBeenCalledWith("s2");
  });

  it("子文件夹下拉：展开时加载，选中跳转；加载失败有说明", async () => {
    layout(10_000);
    const onNavigate = vi.fn();
    const getChildren = vi.fn(async (id: string) => {
      if (id === "s0") throw new Error("网络错误");
      return [{ id: "c1", label: "照片" }, { id: "c2", label: "文档" }];
    });
    render(<PathBar segments={segments.slice(0, 2)} onNavigate={onNavigate} getChildren={getChildren} />);
    press(screen.getByRole("button", { name: "项目 的子文件夹" }));
    const menu = await screen.findByRole("menu");
    await waitFor(() => expect(within(menu).getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["照片", "文档"]));
    expect(getChildren).toHaveBeenCalledWith("s1");
    press(within(menu).getByRole("menuitem", { name: "文档" }));
    expect(onNavigate).toHaveBeenCalledWith("c2");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    press(screen.getByRole("button", { name: "我的文件 的子文件夹" }));
    await waitFor(() => expect(screen.getByRole("menuitem", { name: "加载失败" }).getAttribute("aria-disabled")).toBe("true"));
  });

  it("编辑路径：整段选中；回车提交，返回 false 保持打开；Esc 取消，焦点回到按钮", async () => {
    layout(10_000);
    const onPathSubmit = vi.fn((text: string) => (text.endsWith("不存在") ? false : undefined));
    render(<PathBar segments={segments.slice(0, 3)} onNavigate={() => {}} onPathSubmit={onPathSubmit} />);
    press(screen.getByRole("button", { name: "编辑路径" }));
    const input = screen.getByRole("textbox", { name: "路径" }) as HTMLInputElement;
    expect(input.value).toBe("我的文件/项目/设计");
    fireEvent.change(input, { target: { value: "我的文件/不存在" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await act(async () => {});
    expect(onPathSubmit).toHaveBeenLastCalledWith("我的文件/不存在");
    expect(screen.getByRole("textbox", { name: "路径" })).toBeTruthy();
    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.queryByRole("textbox")).toBeNull();
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "编辑路径" })));
    // 再进一次，提交有效路径后关闭
    press(screen.getByRole("button", { name: "编辑路径" }));
    const again = screen.getByRole("textbox", { name: "路径" });
    fireEvent.change(again, { target: { value: " 我的文件/项目 " } });
    fireEvent.keyDown(again, { key: "Enter" });
    await act(async () => {});
    expect(onPathSubmit).toHaveBeenLastCalledWith("我的文件/项目");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("点路径栏的空白处进入输入；点某一级不进入", () => {
    layout(10_000);
    render(<PathBar segments={segments.slice(0, 2)} onNavigate={() => {}} onPathSubmit={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "项目" }));
    expect(screen.queryByRole("textbox")).toBeNull();
    fireEvent.click(document.querySelector(".ui-path-bar__list:not(.ui-path-bar__measure)")!);
    expect(screen.getByRole("textbox", { name: "路径" })).toBeTruthy();
  });

  it("量宽度的副本对读屏隐藏且不可聚焦", () => {
    layout(10_000);
    render(<PathBar segments={segments} onNavigate={() => {}} />);
    const ruler = document.querySelector<HTMLElement>(".ui-path-bar__ruler")!;
    expect(ruler.getAttribute("aria-hidden")).toBe("true");
    expect(ruler.hasAttribute("inert")).toBe(true);
    expect(ruler.querySelector("button, a, input")).toBeNull();
  });
});
