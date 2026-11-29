import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { createRef, useState } from "react";
import { I18nProvider } from "react-aria-components";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageStack, usePageStackDirty, type PageStackNavigation } from "../src/components/page-stack/page-stack";

type Route = "root" | "a" | "b" | "leaf";
const titles: Record<Route, string> = { root: "设置", a: "成员甲", b: "成员乙", leaf: "权限" };
const lookup = (page: Route) => titles[page];
const observers = new Map<Element, (width: number) => void>();
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class {
    private callback: ResizeObserverCallback;
    constructor(callback: ResizeObserverCallback) { this.callback = callback; }
    observe(el: Element) {
      observers.set(el, (width) => {
        this.callback([{ target: el, contentRect: { width } } as ResizeObserverEntry], this);
      });
    }
    unobserve(el: Element) { observers.delete(el); }
    disconnect() {}
  });
});
afterEach(() => { cleanup(); observers.clear(); vi.unstubAllGlobals(); });
const resize = (root: Element, width: number) => act(() => observers.get(root)!(width));
const row = (name: string) => screen.getByRole("button", { name });
const heading = (name: string) => screen.getByRole("heading", { name });
const viewOf = (name: string) => screen.getByRole("region", { name: `${name}内容` });

function Editor({ nav, route, removeEntry }: { nav: PageStackNavigation<Route>; route: Route; removeEntry: boolean }) {
  const [draft, setDraft] = useState("");
  const [flag, setFlag] = useState(false);
  usePageStackDirty(draft !== "");
  usePageStackDirty(flag);
  const open = (target: Route) => (
    <button type="button" onClick={(e) => void nav.push(target, e.currentTarget)}>{`打开${titles[target]}`}</button>
  );
  return (
    <>
      {route === "root" ? <>{!removeEntry && open("a")}{open("b")}</> : null}
      {route === "a" ? open("leaf") : null}
      <input aria-label={`${titles[route]}草稿`} value={draft} onChange={(e) => setDraft(e.target.value)} />
      <input type="checkbox" aria-label={`${titles[route]}标记`} checked={flag}
        onChange={(e) => setFlag(e.target.checked)} />
    </>
  );
}

function fixture({ removeEntry = false, controls = new Map<Route, PageStackNavigation<Route>>(),
  layout = "stack" as "stack" | "master-detail", initialPage = "root" as Route } = {}) {
  return (
    <PageStack<Route> initialPage={initialPage} layout={layout} getKey={(r) => r} getHeading={lookup}
      renderPage={(route, nav) => {
        controls.set(route, nav);
        return <Editor nav={nav} route={route} removeEntry={removeEntry} />;
      }} />
  );
}

describe("PageStack", () => {
  it("不自动聚焦；三层逐退恢复各自滚位和触发行，而不是最后一次记的行", async () => {
    render(fixture());
    expect(document.activeElement).toBe(document.body);
    const a = row("打开成员甲");
    const rootScroll = viewOf("设置");
    rootScroll.scrollTop = 113;
    fireEvent.click(a);
    expect(document.activeElement).toBe(heading("成员甲"));
    const parent = rootScroll.closest("section")!;
    expect(parent.hidden).toBe(true);
    expect(parent.hasAttribute("inert")).toBe(true);
    const childScroll = viewOf("成员甲");
    const leaf = row("打开权限");
    childScroll.scrollTop = 47;
    fireEvent.click(leaf);
    expect(document.activeElement).toBe(heading("权限"));
    // 模拟隐藏时浏览器丢失了视口的偏移，必须从各自帧的快照恢复。
    rootScroll.scrollTop = 0;
    childScroll.scrollTop = 0;
    fireEvent.click(row("返回成员甲"));
    expect(childScroll.scrollTop).toBe(47);
    expect(document.activeElement).toBe(leaf);
    fireEvent.click(row("返回设置"));
    expect(rootScroll.scrollTop).toBe(113);
    expect(document.activeElement).toBe(a);
  });

  it("不询问保留的脏父页；清掉一个表单的标记不会替另一个表单放行", async () => {
    render(fixture());
    fireEvent.click(row("打开成员甲"));
    const input = screen.getByRole("textbox", { name: "成员甲草稿" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "草稿" } });
    const flag = screen.getByRole("checkbox", { name: "成员甲标记" });
    fireEvent.click(flag);
    fireEvent.click(flag);
    fireEvent.click(row("打开权限"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    fireEvent.click(row("返回成员甲"));
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(screen.getByRole("textbox", { name: "成员甲草稿" })).toBe(input);
    expect(input.value).toBe("草稿");
    fireEvent.click(row("返回设置"));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "继续编辑" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(input.value).toBe("草稿");
    fireEvent.click(row("返回设置"));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "放弃修改" }));
    await waitFor(() => expect(document.activeElement).toBe(row("打开成员甲")));
    expect(input.isConnected).toBe(false);
  });

  it("宽屏重选同一分支保留它，改选别项会检查整个旧后缀，确认期间不接受第二次导航", async () => {
    const controls = new Map<Route, PageStackNavigation<Route>>();
    const { container } = render(fixture({ layout: "master-detail", controls }));
    resize(container.querySelector(".ui-page-stack")!, 720);
    fireEvent.click(row("打开成员甲"));
    fireEvent.change(screen.getByRole("textbox", { name: "成员甲草稿" }), { target: { value: "未保存" } });
    fireEvent.click(row("打开权限"));
    const master = controls.get("root")!;
    expect(master.child).toBe("a");
    expect(await master.push("a")).toBe(false);
    let first!: Promise<boolean>;
    act(() => { first = master.push("b", row("打开成员乙")); });
    expect(await master.push("b")).toBe(false);
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(await first).toBe(false);
    expect(heading("权限")).toBeTruthy();
    fireEvent.click(row("打开成员乙"));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "放弃修改" }));
    await screen.findByRole("heading", { name: "成员乙" });
    expect(container.querySelectorAll(".ui-page-stack__page")).toHaveLength(2);
    expect(controls.get("root")?.child).toBe("b");
  });

  it("过期帧、窄屏隐藏根、非栈顶和根返回都不改变历史", async () => {
    const controls = new Map<Route, PageStackNavigation<Route>>();
    render(fixture({ controls }));
    const initial = controls.get("root")!;
    expect(await initial.pop()).toBe(false);
    fireEvent.click(row("打开成员甲"));
    expect(await initial.push("b")).toBe(false);
    expect(await controls.get("root")!.push("b")).toBe(false);
    const a = controls.get("a")!;
    fireEvent.click(row("打开权限"));
    expect(await a.pop()).toBe(false);
    expect(await controls.get("a")!.pop()).toBe(false);
    expect(heading("权限")).toBeTruthy();
  });

  it("入口被删除时焦点落在父页标题；更换 initialPage 不重置仍然挂载的栈", () => {
    const view = render(fixture());
    fireEvent.click(row("打开成员甲"));
    view.rerender(fixture({ removeEntry: true, initialPage: "b" }));
    fireEvent.click(row("返回设置"));
    expect(document.activeElement).toBe(heading("设置"));
    expect(screen.queryByRole("button", { name: "打开成员甲" })).toBeNull();
  });

  it("收窄只迁移将隐藏的焦点，外部按钮与已显示详情内的焦点不被抢走", () => {
    const { container } = render(<><button type="button">外部</button>{fixture({ layout: "master-detail" })}</>);
    const root = container.querySelector(".ui-page-stack")!;
    resize(root, 720);
    fireEvent.click(row("打开成员甲"));
    row("打开成员乙").focus();
    resize(root, 719);
    expect(document.activeElement).toBe(heading("成员甲"));
    resize(root, 720);
    row("外部").focus();
    resize(root, 719);
    expect(document.activeElement).toBe(row("外部"));
    resize(root, 720);
    const input = screen.getByRole("textbox", { name: "成员甲草稿" });
    input.focus();
    resize(root, 719);
    expect(document.activeElement).toBe(input);
  });

  it("异步确认时来源变成隐藏帧，即使确认也不替换分支", async () => {
    const controls = new Map<Route, PageStackNavigation<Route>>();
    const { container } = render(fixture({ layout: "master-detail", controls }));
    const root = container.querySelector(".ui-page-stack")!;
    resize(root, 800);
    fireEvent.click(row("打开成员甲"));
    fireEvent.click(screen.getByRole("checkbox", { name: "成员甲标记" }));
    let result!: Promise<boolean>;
    act(() => { result = controls.get("root")!.push("b"); });
    resize(root, 400);
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "放弃修改" }));
    expect(await result).toBe(false);
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(heading("成员甲")).toBeTruthy();
  });

  it("互不关联的栈状态隔离，卸载中的确认返回 false", async () => {
    const controls = new Map<Route, PageStackNavigation<Route>>();
    const { container, unmount } = render(<>{fixture({ controls })}{fixture()}</>);
    const [left, right] = container.querySelectorAll<HTMLElement>(".ui-page-stack");
    fireEvent.click(within(left!).getByRole("button", { name: "打开成员甲" }));
    expect(within(right!).getByRole("heading", { name: "设置" })).toBeTruthy();
    fireEvent.click(within(left!).getByRole("checkbox", { name: "成员甲标记" }));
    let result!: Promise<boolean>;
    act(() => { result = controls.get("a")!.pop(); });
    await screen.findByRole("alertdialog");
    unmount();
    expect(await result).toBe(false);
  });

  it("英文文案、根 ref、标题等级和详情占位可用", () => {
    const ref = createRef<HTMLDivElement>();
    render(<I18nProvider locale="en-US"><PageStack ref={ref} initialPage="List" layout="master-detail" headingLevel={3}
      getKey={(r) => r} getHeading={(r) => r} renderPage={(_, nav) => (
        <button type="button" onClick={(e) => void nav.push("Detail", e.currentTarget)}>Open</button>
      )} /></I18nProvider>);
    resize(ref.current!, 800);
    expect(screen.getByText("Select an item to view its details.")).toBeTruthy();
    fireEvent.click(row("Open"));
    expect(screen.getByRole("heading", { level: 3, name: "Detail" })).toBeTruthy();
    expect(row("Back to List")).toBeTruthy();
  });
});
