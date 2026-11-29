/*
 * Sidebar 拖宽：分隔条的 aria、方向键 / Home / End、范围限制、受控、收起时没有把手、宽度写在 CSS 变量上；SidebarLayout fill。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Sidebar, SidebarLayout } from "../src/components/sidebar/sidebar";

afterEach(cleanup);

const key = (el: HTMLElement, k: string) => { fireEvent.keyDown(el, { key: k }); fireEvent.keyUp(el, { key: k }); };

describe("Sidebar 拖宽", () => {
  it("分隔条有名称、当前宽度和范围；方向键每次 16px，Home / End 到头", () => {
    const onWidthChange = vi.fn();
    const { container } = render(<Sidebar isResizable defaultWidth={248} minWidth={200} maxWidth={300} onWidthChange={onWidthChange}>导航</Sidebar>);
    const handle = screen.getByRole("separator", { name: "调整侧边栏宽度" });
    expect(handle.getAttribute("aria-valuenow")).toBe("248");
    expect(handle.getAttribute("aria-valuetext")).toBe("248 像素");
    expect(handle.getAttribute("aria-valuemin")).toBe("200");
    expect(handle.getAttribute("aria-controls")).toBe(container.querySelector("aside")!.id);
    key(handle, "ArrowRight");
    expect(handle.getAttribute("aria-valuenow")).toBe("264");
    key(handle, "ArrowLeft");
    key(handle, "ArrowLeft");
    expect(handle.getAttribute("aria-valuenow")).toBe("232");
    key(handle, "End");
    expect(handle.getAttribute("aria-valuenow")).toBe("300");
    key(handle, "ArrowRight");
    expect(handle.getAttribute("aria-valuenow")).toBe("300");
    key(handle, "Home");
    expect(onWidthChange).toHaveBeenLastCalledWith(200);
    expect((container.querySelector(".ui-sidebar") as HTMLElement).style.getPropertyValue("--ui-sidebar-width")).toBe("200px");
  });

  it("受控时只通知，等待 props", () => {
    const onWidthChange = vi.fn();
    render(<Sidebar isResizable width={260} onWidthChange={onWidthChange}>导航</Sidebar>);
    const handle = screen.getByRole("separator");
    key(handle, "ArrowRight");
    expect(onWidthChange).toHaveBeenCalledWith(276);
    expect(handle.getAttribute("aria-valuenow")).toBe("260");
  });

  it("没写 isResizable、或收起成图标条时没有把手，也不写宽度", () => {
    const view = render(<Sidebar>导航</Sidebar>);
    expect(screen.queryByRole("separator")).toBeNull();
    view.unmount();
    // defaultCollapsed 只在挂载时生效：重新挂一个
    const collapsed = render(<Sidebar isResizable isCollapsible defaultCollapsed>导航</Sidebar>);
    expect(screen.queryByRole("separator")).toBeNull();
    expect((collapsed.container.querySelector(".ui-sidebar") as HTMLElement).style.getPropertyValue("--ui-sidebar-width")).toBe("");
  });

  it("SidebarLayout：默认主体是 main；embedded 时不输出 main（一页只能有一个）", () => {
    const view = render(<SidebarLayout sidebar={<Sidebar>导航</Sidebar>}>主体</SidebarLayout>);
    expect(screen.getByRole("main").textContent).toBe("主体");
    view.rerender(<SidebarLayout embedded sidebar={<Sidebar>导航</Sidebar>}>主体</SidebarLayout>);
    expect(screen.queryByRole("main")).toBeNull();
    expect(view.container.querySelector(".ui-sidebar-layout")!.hasAttribute("data-embedded")).toBe(true);
  });
});
