/*
 * Button 写了 href 时是链接：只有图标的链接也要有读屏名称（之前 aria-label 被丢掉，成了没有名字的链接）。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { ArrowUpRightIcon } from "../src/lib/icons";

afterEach(cleanup);

describe("Button（链接）", () => {
  it("只有图标的链接用 aria-label 作名称，也能用 aria-labelledby / aria-describedby", () => {
    render(
      <>
        <span id="name">外部名称</span>
        <span id="hint">在新标签页打开</span>
        <Button href="https://example.com" icon={<ArrowUpRightIcon />} aria-label="打开源文件" />
        <Button href="/docs" icon={<ArrowUpRightIcon />} aria-labelledby="name" aria-describedby="hint" />
      </>,
    );
    const link = screen.getByRole("link", { name: "打开源文件" });
    expect(link.getAttribute("href")).toBe("https://example.com");
    expect(link.getAttribute("data-icon-only")).toBe("true");
    const other = screen.getByRole("link", { name: "外部名称" });
    expect(other.getAttribute("aria-describedby")).toBe("hint");
  });

  it("有文字的链接按钮名称就是文字", () => {
    render(<Button href="/install">开始使用</Button>);
    expect(screen.getByRole("link", { name: "开始使用" })).toBeTruthy();
  });
});
