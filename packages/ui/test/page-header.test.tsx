import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PageHeader } from "../src/components/page-header/page-header";

afterEach(cleanup);

describe("PageHeader", () => {
  it("默认输出 h1 / size=page 并渲染面包屑、说明、操作和底部插槽", () => {
    render(
      <PageHeader
        heading="任务清单"
        description="查看待处理事项"
        breadcrumbs={<nav aria-label="面包屑">首页 / 任务</nav>}
        actions={<button type="button">新建</button>}
        footer={<div data-testid="footer-slot">筛选区</div>}
      />,
    );
    const heading = screen.getByRole("heading", { level: 1, name: "任务清单" });
    expect(heading.getAttribute("data-size")).toBe("title-1");
    expect(screen.getByText("查看待处理事项")).toBeTruthy();
    expect(screen.getByRole("navigation", { name: "面包屑" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "新建" })).toBeTruthy();
    expect(screen.getByTestId("footer-slot")).toBeTruthy();
  });

  it("size=section 将标题视觉字号降为 title-2 并支持自定义 headingLevel", () => {
    const { container } = render(<PageHeader size="section" headingLevel={3} heading="分区标题" bordered />);
    const header = container.querySelector("header")!;
    const heading = screen.getByRole("heading", { level: 3, name: "分区标题" });
    expect(header.getAttribute("data-size")).toBe("section");
    expect(header.hasAttribute("data-bordered")).toBe(true);
    expect(heading.getAttribute("data-size")).toBe("title-2");
  });

  it("sticky 模式下按滞回阈值（16 / 4）切换 data-condensed", () => {
    const { container } = render(<PageHeader sticky heading="吸顶标题" />);
    const header = container.querySelector("header")!;
    expect(header.hasAttribute("data-sticky")).toBe(true);
    expect(header.hasAttribute("data-condensed")).toBe(false);

    Object.defineProperty(window, "scrollY", { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(header.hasAttribute("data-condensed")).toBe(false);

    Object.defineProperty(window, "scrollY", { value: 20, configurable: true });
    fireEvent.scroll(window);
    expect(header.hasAttribute("data-condensed")).toBe(true);

    // 回退到 10（> 4）时保持 condensed，避免临界闪烁
    Object.defineProperty(window, "scrollY", { value: 10, configurable: true });
    fireEvent.scroll(window);
    expect(header.hasAttribute("data-condensed")).toBe(true);

    // 回到 4 以内恢复展开态
    Object.defineProperty(window, "scrollY", { value: 2, configurable: true });
    fireEvent.scroll(window);
    expect(header.hasAttribute("data-condensed")).toBe(false);
  });
});
