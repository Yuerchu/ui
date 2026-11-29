/*
 * NavList / Sidebar：nav landmark、当前页、分组关联、可折叠分组、多层级联与动作项；窄屏抽屉里点导航项后关闭。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { NavGroup, NavItem, NavList, NavSection } from "../src/components/nav-list/nav-list";
import { Sidebar } from "../src/components/sidebar/sidebar";

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(window, "matchMedia");
});

const Nav = () => (
  <NavList aria-label="文档导航" currentHref="/b">
    <NavSection header="组件">
      <NavItem href="/a">甲</NavItem>
      <NavItem href="/b">乙</NavItem>
    </NavSection>
  </NavList>
);

describe("NavList", () => {
  it("带名称的 nav；和 currentHref 相同的项带 aria-current", () => {
    render(<Nav />);
    const nav = screen.getByRole("navigation", { name: "文档导航" });
    expect(within(nav).getByRole("link", { name: "乙" }).getAttribute("aria-current")).toBe("page");
    expect(within(nav).getByRole("link", { name: "甲" }).hasAttribute("aria-current")).toBe(false);
  });

  it("分组标题关联到组内列表", () => {
    render(<Nav />);
    expect(screen.getByRole("list", { name: "组件" })).toBeTruthy();
  });

  it("NavItem 省略 href 时渲染为按钮并触发 onPress", () => {
    const onPress = vi.fn();
    render(
      <NavList aria-label="快捷入口" size="sm">
        <NavItem onPress={onPress}>新建对话</NavItem>
      </NavList>,
    );
    const btn = screen.getByRole("button", { name: "新建对话" });
    act(() => void fireEvent.click(btn));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("NavSection 开启 isCollapsible 后可折叠和展开", () => {
    render(
      <NavList aria-label="工作区">
        <NavSection header="项目" isCollapsible defaultExpanded>
          <NavItem href="/p1">项目一</NavItem>
        </NavSection>
      </NavList>,
    );
    const toggle = screen.getByRole("button", { name: "项目" });
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "项目一" })).toBeTruthy();
    act(() => void fireEvent.click(toggle));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "项目一" })).toBeNull();
  });

  it("NavGroup 默认整行折叠展开，带 onPress 时拆分为独立折叠按钮和主按钮", () => {
    const onSelect = vi.fn();
    render(
      <NavList aria-label="工作区" showGuides>
        <NavGroup label="普通分组">
          <NavItem href="/a">子项甲</NavItem>
        </NavGroup>
        <NavGroup
          label="Meridian"
          defaultExpanded
          isSelected
          onPress={onSelect}
          actions={<Button variant="ghost" size="sm" aria-label="更多操作">+</Button>}
        >
          <NavItem href="/b">子项乙</NavItem>
        </NavGroup>
      </NavList>,
    );
    // 默认折叠
    const plain = screen.getByRole("button", { name: "普通分组" });
    expect(plain.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByRole("link", { name: "子项甲" })).toBeNull();
    act(() => void fireEvent.click(plain));
    expect(plain.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "子项甲" })).toBeTruthy();

    // 拆分模式：主按钮切换选中，箭头按钮折叠
    const main = screen.getByRole("button", { name: "Meridian" });
    expect(main.getAttribute("aria-pressed")).toBe("true");
    act(() => void fireEvent.click(main));
    expect(onSelect).toHaveBeenCalledTimes(1);
    const collapse = screen.getByRole("button", { name: "折叠 Meridian" });
    expect(collapse.getAttribute("aria-expanded")).toBe("true");
    act(() => void fireEvent.click(collapse));
    expect(screen.queryByRole("link", { name: "子项乙" })).toBeNull();
    expect(screen.getByRole("button", { name: "展开 Meridian" }).getAttribute("aria-expanded")).toBe("false");
  });
});

describe("Sidebar", () => {
  it("菜单按钮打开抽屉；点导航项后抽屉关闭", () => {
    // 抽屉只在确认是窄屏后才挂上，和样式的 (width < 768px) 同一条查询
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => ({
        matches: true,
        media: "(width < 768px)",
        addEventListener() {},
        removeEventListener() {},
      }),
    });
    render(
      <Sidebar aria-label="文档">
        <Nav />
      </Sidebar>,
    );
    const open = screen.getByRole("button", { name: "打开导航" });
    act(() => {
      fireEvent.keyDown(open, { key: "Enter" });
      fireEvent.keyUp(open, { key: "Enter" });
    });
    const dialog = screen.getByRole("dialog", { name: "文档" });
    const link = within(dialog).getByRole("link", { name: "甲" });
    act(() => {
      fireEvent.keyDown(link, { key: "Enter" });
      fireEvent.keyUp(link, { key: "Enter" });
    });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
