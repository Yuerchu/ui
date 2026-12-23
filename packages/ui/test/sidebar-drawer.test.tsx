/*
 * Sidebar 窄屏抽屉：受控只回调、可藏顶栏、离开窄屏通知一次关闭、不写 history。
 * 断点用 matchMedia，查询串必须和 sidebar.css 一致。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useEffect, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { Dialog } from "../src/components/dialog/dialog";
import { NavGroup, NavItem, NavList } from "../src/components/nav-list/nav-list";
import { Sidebar, SidebarLayout } from "../src/components/sidebar/sidebar";

afterEach(cleanup);

const nav = (
  <NavList aria-label="导航">
    <NavItem href="/a">设置</NavItem>
  </NavList>
);

function installMatchMedia(initial: boolean) {
  let matches = initial;
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const queries: string[] = [];
  const previous = window.matchMedia;
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: (query: string) => {
      queries.push(query);
      return {
        get matches() {
          return matches;
        },
        media: query,
        addEventListener(_: string, cb: (event: MediaQueryListEvent) => void) {
          listeners.add(cb);
        },
        removeEventListener(_: string, cb: (event: MediaQueryListEvent) => void) {
          listeners.delete(cb);
        },
      };
    },
  });
  return {
    queries,
    set(next: boolean) {
      matches = next;
      for (const cb of listeners) cb({ matches: next } as MediaQueryListEvent);
    },
    restore() {
      Object.defineProperty(window, "matchMedia", { configurable: true, value: previous });
    },
  };
}

describe("Sidebar 抽屉", () => {
  let media: ReturnType<typeof installMatchMedia> | undefined;

  afterEach(() => {
    media?.restore();
    media = undefined;
    vi.restoreAllMocks();
  });

  it("默认有手机顶栏；showMobileBar 为 false 时不渲染顶栏和打开按钮", () => {
    const { rerender, container } = render(<Sidebar>{nav}</Sidebar>);
    expect(container.querySelector(".ui-sidebar__bar")).toBeTruthy();
    expect(container.querySelector(".ui-sidebar")!.hasAttribute("data-mobile-bar")).toBe(true);
    expect(screen.getByRole("button", { name: "打开导航" })).toBeTruthy();
    rerender(<Sidebar showMobileBar={false}>{nav}</Sidebar>);
    expect(container.querySelector(".ui-sidebar__bar")).toBeNull();
    expect(container.querySelector(".ui-sidebar")!.hasAttribute("data-mobile-bar")).toBe(false);
    expect(screen.queryByRole("button", { name: "打开导航" })).toBeNull();
  });

  it("受控：点打开只回调 true，父级不改就不打开", () => {
    media = installMatchMedia(true);
    const calls: boolean[] = [];
    render(
      <Sidebar isDrawerOpen={false} onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    act(() => void fireEvent.click(screen.getByRole("button", { name: "打开导航" })));
    expect(calls).toEqual([true]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("窄屏打开后，关闭按钮回调 false；非 NavItem 的子内容不会关", () => {
    media = installMatchMedia(true);
    const calls: boolean[] = [];
    const mark = vi.fn();
    render(
      <Sidebar isDrawerOpen onDrawerOpenChange={(open) => calls.push(open)}>
        <Button onPress={mark}>标记</Button>
        {nav}
      </Sidebar>,
    );
    expect(screen.getByRole("dialog", { name: "侧边栏" })).toBeTruthy();
    act(() => void fireEvent.click(screen.getByRole("button", { name: "标记" })));
    expect(mark).toHaveBeenCalledOnce();
    expect(calls).toEqual([]);
    expect(screen.getByRole("dialog", { name: "侧边栏" })).toBeTruthy();
    act(() => void fireEvent.click(screen.getByRole("button", { name: "关闭导航" })));
    expect(calls).toEqual([false]);
  });

  it("点 NavItem 会关闭", () => {
    media = installMatchMedia(true);
    const calls: boolean[] = [];
    render(
      <Sidebar isDrawerOpen onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    act(() => void fireEvent.click(screen.getByRole("link", { name: "设置" })));
    expect(calls).toEqual([false]);
  });

  it("离开窄屏且还开着时回调一次 false，父级不改也不会再发；已经关着不多发", () => {
    media = installMatchMedia(true);
    const calls: boolean[] = [];
    const { rerender } = render(
      <Sidebar isDrawerOpen onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    expect(screen.getByRole("dialog")).toBeTruthy();
    act(() => media!.set(false));
    expect(calls).toEqual([false]);
    expect(screen.queryByRole("dialog")).toBeNull();
    rerender(
      <Sidebar isDrawerOpen onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    expect(calls).toEqual([false]);
    rerender(
      <Sidebar isDrawerOpen={false} onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    act(() => media!.set(true));
    act(() => media!.set(false));
    expect(calls).toEqual([false]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("一开始就在宽屏但传入打开，量到视口后回调一次 false，不挂对话框", () => {
    media = installMatchMedia(false);
    const calls: boolean[] = [];
    render(
      <Sidebar isDrawerOpen onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    expect(calls).toEqual([false]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("从宽拉回窄不回调，也不打开", () => {
    media = installMatchMedia(false);
    const calls: boolean[] = [];
    render(
      <Sidebar isDrawerOpen={false} onDrawerOpenChange={(open) => calls.push(open)}>
        {nav}
      </Sidebar>,
    );
    act(() => media!.set(true));
    expect(calls).toEqual([]);
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("断点查询跟 SidebarLayout：默认 768，drawerBelow=lg 为 1024", () => {
    media = installMatchMedia(false);
    const { rerender } = render(
      <SidebarLayout sidebar={<Sidebar>{nav}</Sidebar>}>主体</SidebarLayout>,
    );
    expect(media.queries).toContain("(width < 768px)");
    media.queries.length = 0;
    rerender(
      <SidebarLayout drawerBelow="lg" sidebar={<Sidebar>{nav}</Sidebar>}>
        主体
      </SidebarLayout>,
    );
    expect(media.queries).toContain("(width < 1024px)");
  });

  it("藏起顶栏后，窄屏受控打开仍有对话框", () => {
    media = installMatchMedia(true);
    render(
      <Sidebar showMobileBar={false} isDrawerOpen onDrawerOpenChange={() => {}}>
        {nav}
      </Sidebar>,
    );
    expect(screen.queryByRole("button", { name: "打开导航" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "侧边栏" })).toBeTruthy();
  });

  it("打开和关闭都不写 history", () => {
    media = installMatchMedia(true);
    const pushState = vi.spyOn(history, "pushState");
    const go = vi.spyOn(history, "go");
    render(<Sidebar defaultDrawerOpen>{nav}</Sidebar>);
    expect(screen.getByRole("dialog")).toBeTruthy();
    act(() => void fireEvent.click(screen.getByRole("button", { name: "关闭导航" })));
    expect(screen.queryByRole("dialog")).toBeNull();
    act(() => media!.set(false));
    expect(pushState).not.toHaveBeenCalled();
    expect(go).not.toHaveBeenCalled();
  });

  it("窄屏开关抽屉与跨断点切换时只挂载一次 children，且保留非受控导航分组与跨抽屉对话框状态", () => {
    media = installMatchMedia(true);
    let mounts = 0;
    let unmounts = 0;

    function StatefulNav({ onCloseDrawer }: { onCloseDrawer: () => void }) {
      const [dialogOpen, setDialogOpen] = useState(false);
      useEffect(() => {
        mounts += 1;
        return () => {
          unmounts += 1;
        };
      }, []);
      return (
        <>
          <NavList aria-label="项目导航">
            <NavGroup label="研发项目" defaultExpanded={false}>
              <NavItem href="/proj">子项</NavItem>
            </NavGroup>
          </NavList>
          <Button
            onPress={() => {
              onCloseDrawer();
              setDialogOpen(true);
            }}
          >
            打开跨抽屉弹窗
          </Button>
          <Dialog isOpen={dialogOpen} onOpenChange={setDialogOpen} heading="跨抽屉弹窗">
            <p>弹窗内容</p>
          </Dialog>
        </>
      );
    }

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <Sidebar isCollapsible isDrawerOpen={open} onDrawerOpenChange={setOpen}>
          <StatefulNav onCloseDrawer={() => setOpen(false)} />
        </Sidebar>
      );
    }

    const { unmount } = render(<Harness />);
    expect(mounts).toBe(1);
    expect(unmounts).toBe(0);

    // 打开窄屏抽屉：复用了已挂载实例，不重复挂载
    act(() => void fireEvent.click(screen.getByRole("button", { name: "打开导航" })));
    expect(screen.getByRole("dialog", { name: "侧边栏" })).toBeTruthy();
    expect(mounts).toBe(1);
    expect(unmounts).toBe(0);

    // 在抽屉内展开非受控 NavGroup
    act(() => void fireEvent.click(screen.getByRole("button", { name: "研发项目" })));
    expect(screen.getByRole("link", { name: "子项" })).toBeTruthy();

    // 触发“关抽屉 + 开子对话框”：抽屉关闭但子对话框和 children 仍存活
    act(() => void fireEvent.click(screen.getByRole("button", { name: "打开跨抽屉弹窗" })));
    expect(screen.queryByRole("dialog", { name: "侧边栏" })).toBeNull();
    expect(screen.getByRole("dialog", { name: "跨抽屉弹窗" })).toBeTruthy();
    expect(mounts).toBe(1);
    expect(unmounts).toBe(0);

    // 关掉子对话框后重开抽屉，再切到宽屏，再切收起/展开：非受控展开态始终保留
    act(() => void fireEvent.click(screen.getByRole("button", { name: "关闭" })));
    expect(screen.queryByRole("dialog", { name: "跨抽屉弹窗" })).toBeNull();
    act(() => void fireEvent.click(screen.getByRole("button", { name: "打开导航" })));
    expect(screen.getByRole("link", { name: "子项" })).toBeTruthy();

    act(() => media!.set(false));
    expect(screen.queryByRole("dialog", { name: "侧边栏" })).toBeNull();
    expect(screen.getByRole("link", { name: "子项" })).toBeTruthy();

    act(() => void fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" })));
    act(() => void fireEvent.click(screen.getByRole("button", { name: "展开侧边栏" })));
    expect(screen.getByRole("link", { name: "子项" })).toBeTruthy();
    expect(mounts).toBe(1);
    expect(unmounts).toBe(0);

    unmount();
    expect(unmounts).toBe(1);
  });
});
