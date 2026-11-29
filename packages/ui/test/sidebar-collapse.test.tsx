/*
 * Sidebar 收起：非受控点按钮切换；受控时只调 onCollapsedChange；收起时导航项文字仍在（链接名称不变），没图标的显示第一个字。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { NavItem, NavList } from "../src/components/nav-list/nav-list";
import { Sidebar, SidebarLayout } from "../src/components/sidebar/sidebar";

afterEach(cleanup);

const nav = (
  <NavList aria-label="导航">
    <NavItem href="/a">设置</NavItem>
  </NavList>
);

describe("Sidebar collapse", () => {
  it("非受控：点按钮收起、再点展开；收起时链接名称不变，显示第一个字", () => {
    const { container } = render(<Sidebar isCollapsible>{nav}</Sidebar>);
    const panel = container.querySelector(".ui-sidebar__panel")!;
    act(() => void fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" })));
    expect(panel.hasAttribute("data-collapsed")).toBe(true);
    expect(panel.querySelector(".ui-nav-item__initial")?.textContent).toBe("设");
    expect(screen.getAllByRole("link", { name: "设置" }).length).toBeGreaterThan(0);
    act(() => void fireEvent.click(screen.getByRole("button", { name: "展开侧边栏" })));
    expect(panel.hasAttribute("data-collapsed")).toBe(false);
  });

  it("受控：只调用 onCollapsedChange，不自己切换", () => {
    const calls: boolean[] = [];
    const { container } = render(
      <Sidebar isCollapsible isCollapsed={false} onCollapsedChange={(c) => calls.push(c)}>
        {nav}
      </Sidebar>,
    );
    act(() => void fireEvent.click(screen.getByRole("button", { name: "收起侧边栏" })));
    expect(calls).toEqual([true]);
    expect(container.querySelector(".ui-sidebar__panel")!.hasAttribute("data-collapsed")).toBe(false);
  });

  it("没写 isCollapsible：没有按钮，isCollapsed 也不生效", () => {
    const { container } = render(<Sidebar isCollapsed>{nav}</Sidebar>);
    expect(screen.queryByRole("button", { name: /侧边栏/ })).toBeNull();
    expect(container.querySelector(".ui-sidebar__panel")!.hasAttribute("data-collapsed")).toBe(false);
  });

  it("收起时渲染 collapsedFooter，并在其中保留图标条上下文", () => {
    const { container } = render(
      <Sidebar
        isCollapsible
        defaultCollapsed
        footer={<span>完整底栏</span>}
        collapsedFooter={
          <NavList aria-label="底栏导航">
            <NavItem href="/settings">设置</NavItem>
          </NavList>
        }
      >
        {nav}
      </Sidebar>,
    );
    const panel = container.querySelector(".ui-sidebar__panel")!;
    expect(panel.querySelector(".ui-sidebar__footer")?.querySelector(".ui-nav-item__initial")?.textContent).toBe("设");
    expect(screen.queryByText("完整底栏")).toBeNull();
  });
});

describe("SidebarLayout 什么时候收进抽屉", () => {
  it("默认 md，写了 drawerBelow 就用它（CSS 按 data-drawer-below 切换）", () => {
    const { container, rerender } = render(<SidebarLayout sidebar={<Sidebar>导航</Sidebar>}>主体</SidebarLayout>);
    expect((container.firstElementChild as HTMLElement).dataset.drawerBelow).toBe("md");
    rerender(
      <SidebarLayout sidebar={<Sidebar>导航</Sidebar>} drawerBelow="lg">
        主体
      </SidebarLayout>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.drawerBelow).toBe("lg");
  });

  it("inset 写在布局上，不传就没有这个属性", () => {
    const { container, rerender } = render(<SidebarLayout sidebar={<Sidebar>导航</Sidebar>}>主体</SidebarLayout>);
    expect((container.firstElementChild as HTMLElement).hasAttribute("data-variant")).toBe(false);
    rerender(
      <SidebarLayout sidebar={<Sidebar>导航</Sidebar>} variant="inset">
        主体
      </SidebarLayout>,
    );
    expect((container.firstElementChild as HTMLElement).dataset.variant).toBe("inset");
  });
});
