/*
 * PageStack 的两个可选能力：
 * - history：每压一层写一条同地址的历史记录，后退等价于返回；被拒绝的后退把记录补回去；前进被退回；卸载时退掉自己写的记录
 * - scroller="host"：每页不带滚动区，外层滚动容器的位置按层保存和恢复
 * jsdom 的 history 会异步触发 popstate，所以每次后退之后要等一轮。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PageStack, usePageStackDirty, type PageStackNavigation, type PageStackProps } from "../src/components/page-stack/page-stack";

type Route = "root" | "a" | "leaf";
const titles: Record<Route, string> = { root: "设置", a: "成员甲", leaf: "权限" };
const flush = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 30)); });
const row = (name: string) => screen.getByRole("button", { name });
const heading = (name: string) => screen.getByRole("heading", { name });
const mark = () => (window.history.state as { __uiPageStack?: { depth: number } } | null)?.__uiPageStack;

function Page({ nav, route }: { nav: PageStackNavigation<Route>; route: Route }) {
  const [draft, setDraft] = useState("");
  usePageStackDirty(draft !== "");
  return (
    <>
      {route === "root" ? <button type="button" onClick={(e) => void nav.push("a", e.currentTarget)}>打开成员甲</button> : null}
      {route === "a" ? <button type="button" onClick={(e) => void nav.push("leaf", e.currentTarget)}>打开权限</button> : null}
      <input aria-label={`${titles[route]}草稿`} value={draft} onChange={(e) => setDraft(e.target.value)} />
    </>
  );
}

const stack = (props: Partial<PageStackProps<Route>> = {}) => (
  <PageStack<Route> initialPage="root" getKey={(r) => r} getHeading={(r) => titles[r]}
    renderPage={(route, nav) => <Page nav={nav} route={route} />} {...props} />
);

beforeEach(async () => {
  window.history.replaceState(null, "");
  await flush();
});
afterEach(async () => {
  cleanup();
  await flush();
});

describe("PageStack history", () => {
  it("默认不碰浏览器历史", () => {
    const before = window.history.length;
    render(stack());
    fireEvent.click(row("打开成员甲"));
    expect(window.history.length).toBe(before);
    expect(mark()).toBeUndefined();
  });

  it("每压一层写一条同地址的记录，并保留路由库放在 state 里的东西", () => {
    window.history.replaceState({ router: "keep" }, "");
    const url = window.location.href;
    const before = window.history.length;
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    expect(window.history.length).toBe(before + 1);
    expect(mark()?.depth).toBe(1);
    expect((window.history.state as { router?: string }).router).toBe("keep");
    fireEvent.click(row("打开权限"));
    expect(mark()?.depth).toBe(2);
    expect(window.location.href).toBe(url);
  });

  it("后退手势逐层返回", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    fireEvent.click(row("打开权限"));
    act(() => window.history.back());
    await waitFor(() => expect(heading("成员甲")).toBeTruthy());
    expect(screen.queryByRole("heading", { name: "权限" })).toBeNull();
    act(() => window.history.back());
    await waitFor(() => expect(heading("设置")).toBeTruthy());
    expect(mark()).toBeUndefined();
  });

  it("界面上的返回按钮同步退掉那条记录，不会连退两层", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    fireEvent.click(row("打开权限"));
    fireEvent.click(row("返回成员甲"));
    await flush();
    expect(heading("成员甲")).toBeTruthy();
    expect(mark()?.depth).toBe(1);
  });

  it("一次后退好几层：栈一次退到位，只在有未保存修改时问一次", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    fireEvent.click(row("打开权限"));
    act(() => window.history.go(-2));
    await waitFor(() => expect(heading("设置")).toBeTruthy());
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(mark()).toBeUndefined();
  });

  it("一次后退好几层：被丢掉的中间层有未保存修改，也只问一次；选继续编辑，一层都不退", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    fireEvent.change(screen.getByRole("textbox", { name: "成员甲草稿" }), { target: { value: "草稿" } });
    fireEvent.click(row("打开权限"));
    act(() => window.history.go(-2));
    const dialog = await screen.findByRole("alertdialog");
    expect(screen.getAllByRole("alertdialog")).toHaveLength(1);
    fireEvent.click(within(dialog).getByRole("button", { name: "继续编辑" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await flush();
    // 两层都还在，浏览器历史也补回了两条
    expect(heading("权限")).toBeTruthy();
    expect(mark()?.depth).toBe(2);
    act(() => window.history.go(-2));
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "放弃修改" }));
    await waitFor(() => expect(heading("设置")).toBeTruthy());
    expect(mark()).toBeUndefined();
  });

  it("有未保存修改时后退：选继续编辑，消耗掉的记录补回去，下一次后退仍然逐层生效", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    fireEvent.change(screen.getByRole("textbox", { name: "成员甲草稿" }), { target: { value: "草稿" } });
    act(() => window.history.back());
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "继续编辑" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    await flush();
    expect(heading("成员甲")).toBeTruthy();
    // 记录补回来了：还在第 1 层，再后退还会问
    expect(mark()?.depth).toBe(1);
    act(() => window.history.back());
    fireEvent.click(within(await screen.findByRole("alertdialog")).getByRole("button", { name: "放弃修改" }));
    await waitFor(() => expect(heading("设置")).toBeTruthy());
    expect(mark()).toBeUndefined();
  });

  it("前进到已经关掉的层会被退回来", async () => {
    render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    act(() => window.history.back());
    await waitFor(() => expect(heading("设置")).toBeTruthy());
    act(() => window.history.forward());
    await flush();
    expect(heading("设置")).toBeTruthy();
    expect(mark()).toBeUndefined();
  });

  it("栈被拆掉时退掉自己写的记录", async () => {
    const view = render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    expect(mark()?.depth).toBe(1);
    view.unmount();
    await flush();
    expect(mark()).toBeUndefined();
  });

  it("栈被拆掉时，当前记录已经不是自己的（路由去了别处），不去退", async () => {
    const view = render(stack({ history: true }));
    fireEvent.click(row("打开成员甲"));
    // 路由库推了一条新记录
    window.history.pushState({ route: "elsewhere" }, "");
    const length = window.history.length;
    view.unmount();
    await flush();
    expect(window.history.length).toBe(length);
    expect((window.history.state as { route?: string }).route).toBe("elsewhere");
  });
});

describe("PageStack scroller=host", () => {
  function Host({ explicit }: { explicit: boolean }) {
    const [host, setHost] = useState<HTMLDivElement | null>(null);
    return (
      <div ref={setHost} data-testid="host" style={{ overflowY: "auto" }}>
        {stack({ scroller: "host", ...(explicit ? { getScrollElement: () => host } : {}) })}
      </div>
    );
  }

  it("每页不带滚动区，外层的滚动位置按层保存和恢复：进入新一层从顶部开始", () => {
    render(<Host explicit />);
    // 带标题的页本身是 region；每层自带的滚动区才叫“…内容”
    expect(screen.queryByRole("region", { name: "设置内容" })).toBeNull();
    const host = screen.getByTestId("host");
    host.scrollTop = 113;
    fireEvent.click(row("打开成员甲"));
    expect(host.scrollTop).toBe(0);
    host.scrollTop = 47;
    fireEvent.click(row("打开权限"));
    expect(host.scrollTop).toBe(0);
    // 模拟隐藏时浏览器丢了偏移：必须从各层的快照恢复
    host.scrollTop = 999;
    fireEvent.click(row("返回成员甲"));
    expect(host.scrollTop).toBe(47);
    fireEvent.click(row("返回设置"));
    expect(host.scrollTop).toBe(113);
  });

  it("不传 getScrollElement 时取最近的可滚动祖先", () => {
    render(<Host explicit={false} />);
    const host = screen.getByTestId("host");
    host.scrollTop = 80;
    fireEvent.click(row("打开成员甲"));
    expect(host.scrollTop).toBe(0);
    fireEvent.click(row("返回设置"));
    expect(host.scrollTop).toBe(80);
  });

  it("默认的 layer 仍然每页一个带名称的滚动区", () => {
    render(stack());
    expect(screen.getByRole("region", { name: "设置内容" })).toBeTruthy();
  });
});
