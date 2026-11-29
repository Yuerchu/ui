/*
 * UIProvider：不依赖框架。传入 navigate 时带 href 的组件走它（Vite / Tauri 的客户端路由），不传时是普通链接。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../src/components/button/button";
import { Link } from "../src/components/link/link";
import { UIProvider } from "../src/lib/ui-provider";

afterEach(cleanup);

describe("UIProvider", () => {
  it("写了 navigate：点击站内链接交给它跳转，不让浏览器整页加载", () => {
    const navigate = vi.fn();
    render(
      <UIProvider navigate={navigate}>
        <Link href="/settings">设置</Link>
        <Button href="/install">开始使用</Button>
      </UIProvider>,
    );
    const link = screen.getByRole("link", { name: "设置" });
    expect(fireEvent.click(link)).toBe(false); // 默认行为被拦下
    expect(navigate).toHaveBeenCalledWith("/settings", undefined);
    fireEvent.click(screen.getByRole("link", { name: "开始使用" }));
    expect(navigate).toHaveBeenLastCalledWith("/install", undefined);
  });

  it("useHref 决定 a 元素上的地址（hash 路由）", () => {
    render(
      <UIProvider navigate={() => {}} useHref={(href) => `#${href}`}>
        <Link href="/settings">设置</Link>
      </UIProvider>,
    );
    expect(screen.getByRole("link", { name: "设置" }).getAttribute("href")).toBe("#/settings");
  });

  it("没写 navigate：普通链接，地址原样写在 a 元素上", () => {
    render(
      <UIProvider>
        <Link href="/settings">设置</Link>
      </UIProvider>,
    );
    const link = screen.getByRole("link", { name: "设置" });
    expect(link.getAttribute("href")).toBe("/settings");
  });
});
