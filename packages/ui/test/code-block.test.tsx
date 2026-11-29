/*
 * CodeBlock：可聚焦的代码区域、复制、服务端高亮的输出能被正确显示。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CodeBlock } from "../src/components/code-block/code-block";
import { highlight } from "../src/lib/highlight";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);
afterEach(resetAnnouncements);

describe("CodeBlock", () => {
  it("代码区域是带名称、可聚焦的 region", () => {
    render(<CodeBlock filename="app/layout.tsx" code="export {};" />);
    const region = screen.getByRole("region", { name: "app/layout.tsx" });
    expect(region.getAttribute("tabindex")).toBe("0");
    expect(region.textContent).toBe("export {};");
  });

  it("复制：写入剪贴板，按钮变成已复制状态（名称不变），读屏播报", async () => {
    let copied = "";
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (t: string) => void (copied = t) }, configurable: true });
    render(<CodeBlock code="pnpm add @yuerchu/ui" />);
    const button = screen.getByRole("button", { name: "复制代码" });
    await act(async () => {
      fireEvent.keyDown(button, { key: "Enter" });
      fireEvent.keyUp(button, { key: "Enter" });
    });
    expect(copied).toBe("pnpm add @yuerchu/ui");
    // 读屏名称不随状态变（名称变化读屏不一定读），结果靠播报
    expect(screen.getByRole("button", { name: "复制代码" }).dataset.state).toBe("copied");
    expect(lastAnnouncement()).toBe("已复制到剪贴板");
  });

  it("highlight() 输出两套颜色变量，CodeBlock 原样显示", async () => {
    const html = await highlight("const a = 1;", "ts");
    expect(html).toContain("--shiki-light");
    expect(html).toContain("--shiki-dark");
    render(<CodeBlock code="const a = 1;" html={html} />);
    expect(screen.getByRole("region").textContent).toBe("const a = 1;");
  });
});
