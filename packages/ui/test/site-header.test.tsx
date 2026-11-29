/*
 * SiteHeader：nav 有名称；分组是 disclosure（aria-expanded / aria-controls），Esc 收起并回到按钮，同时只展开一个；
 * 当前页 aria-current；窄屏菜单按钮打开抽屉。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteHeader, SiteNavGroup, SiteNavGroupLink, SiteNavGroupSection, SiteNavLink } from "../src/components/site-header/site-header";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

function view() {
  return render(
    <SiteHeader brand={<a href="/">筑云图档</a>}>
      <SiteNavGroup label="产品">
        <SiteNavGroupLink href="#a" description="说明">
          时间线
        </SiteNavGroupLink>
      </SiteNavGroup>
      <SiteNavGroup label="资源">
        <SiteNavGroupLink href="#b">文档</SiteNavGroupLink>
      </SiteNavGroup>
      <SiteNavLink href="#pricing" isCurrent>
        定价
      </SiteNavLink>
    </SiteHeader>,
  );
}

describe("SiteHeader", () => {
  it("导航有名称；当前页 aria-current", () => {
    view();
    const nav = screen.getByRole("navigation", { name: "主导航" });
    expect(within(nav).getByRole("link", { name: "定价" }).getAttribute("aria-current")).toBe("page");
  });

  it("分组：disclosure 按钮，展开后是链接不是菜单；Esc 收起并回到按钮", () => {
    view();
    const nav = screen.getByRole("navigation", { name: "主导航" });
    const product = within(nav).getByRole("button", { name: "产品" });
    expect(product.getAttribute("aria-expanded")).toBe("false");
    const panel = document.getElementById(product.getAttribute("aria-controls")!)!;
    expect(panel.hidden).toBe(true);
    press(product);
    expect(product.getAttribute("aria-expanded")).toBe("true");
    expect(panel.hidden).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
    const link = within(panel).getByRole("link");
    expect(link.textContent).toContain("时间线");
    act(() => link.focus());
    fireEvent.keyDown(link, { key: "Escape" });
    expect(product.getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(product);
  });

  it("同时只展开一个分组", () => {
    view();
    const nav = screen.getByRole("navigation", { name: "主导航" });
    press(within(nav).getByRole("button", { name: "产品" }));
    press(within(nav).getByRole("button", { name: "资源" }));
    expect(within(nav).getByRole("button", { name: "产品" }).getAttribute("aria-expanded")).toBe("false");
    expect(within(nav).getByRole("button", { name: "资源" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("菜单按钮打开抽屉，抽屉里有同样的导航", async () => {
    view();
    const menu = screen.getByRole("button", { name: "菜单" });
    press(menu);
    const drawer = await screen.findByRole("dialog", { name: "菜单" });
    expect(within(drawer).getByRole("navigation", { name: "主导航" })).toBeTruthy();
    expect(within(drawer).getByRole("button", { name: "产品" })).toBeTruthy();
  });

  it("大菜单：每一栏是以小标题命名的链接列表，抽屉里一样", async () => {
    render(
      <SiteHeader brand={<a href="/">筑云图档</a>}>
        <SiteNavGroup label="全部分类" layout="mega">
          <SiteNavGroupSection heading="数码">
            <SiteNavGroupLink href="#phones">手机</SiteNavGroupLink>
          </SiteNavGroupSection>
          <SiteNavGroupSection heading="家居">
            <SiteNavGroupLink href="#kitchen">厨具</SiteNavGroupLink>
          </SiteNavGroupSection>
        </SiteNavGroup>
      </SiteHeader>,
    );
    const nav = screen.getByRole("navigation", { name: "主导航" });
    const trigger = within(nav).getByRole("button", { name: "全部分类" });
    expect(trigger.closest("li")!.getAttribute("data-layout")).toBe("mega");
    press(trigger);
    expect(within(within(nav).getByRole("list", { name: "家居" })).getByRole("link", { name: "厨具" })).toBeTruthy();
    press(screen.getByRole("button", { name: "菜单" }));
    const drawer = await screen.findByRole("dialog", { name: "菜单" });
    press(within(drawer).getByRole("button", { name: "全部分类" }));
    expect(within(drawer).getByRole("list", { name: "数码" })).toBeTruthy();
  });

  describe("hideOnScroll", () => {
    const scrollTo = (y: number) => {
      Object.defineProperty(window, "scrollY", { value: y, configurable: true, writable: true });
      fireEvent.scroll(window);
    };
    afterEach(() => scrollTo(0));

    it("往下滚收起，往上滚出现；抖动小于阈值不算换方向", () => {
      const { container } = render(
        <SiteHeader hideOnScroll brand={<a href="/">筑云图档</a>}>
          <SiteNavLink href="#a">定价</SiteNavLink>
        </SiteHeader>,
      );
      const header = container.querySelector(".ui-site-header")!;
      scrollTo(300);
      expect(header.hasAttribute("data-hidden")).toBe(true);
      scrollTo(296);
      expect(header.hasAttribute("data-hidden")).toBe(true);
      scrollTo(200);
      expect(header.hasAttribute("data-hidden")).toBe(false);
    });

    it("焦点在顶栏里时不收起；Tab 进收起的顶栏时出现", () => {
      const { container } = render(
        <SiteHeader hideOnScroll brand={<a href="/">筑云图档</a>}>
          <SiteNavLink href="#a">定价</SiteNavLink>
        </SiteHeader>,
      );
      const header = container.querySelector(".ui-site-header")!;
      scrollTo(300);
      expect(header.hasAttribute("data-hidden")).toBe(true);
      act(() => screen.getByRole("link", { name: "筑云图档" }).focus());
      expect(header.hasAttribute("data-hidden")).toBe(false);
      scrollTo(600);
      expect(header.hasAttribute("data-hidden")).toBe(false);
    });

    it("未传入 hideOnScroll 时保持显示", () => {
      const { container } = view();
      scrollTo(300);
      expect(container.querySelector(".ui-site-header")!.hasAttribute("data-hidden")).toBe(false);
    });
  });
});
