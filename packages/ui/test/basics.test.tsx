/*
 * Separator / Spinner / ProgressBar / ScrollArea：角色和读屏信息。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressBar } from "../src/components/progress-bar/progress-bar";
import { ScrollArea } from "../src/components/scroll-area/scroll-area";
import { Separator } from "../src/components/separator/separator";
import { Spinner } from "../src/components/spinner/spinner";

afterEach(cleanup);

describe("基础展示组件", () => {
  it("Separator：竖向时 aria-orientation=vertical", () => {
    render(<Separator orientation="vertical" />);
    expect(screen.getByRole("separator").getAttribute("aria-orientation")).toBe("vertical");
  });

  it("Spinner：不确定进度的 progressbar，读出 aria-label", () => {
    render(<Spinner aria-label="正在加载项目" />);
    const bar = screen.getByRole("progressbar", { name: "正在加载项目" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
  });

  it("ProgressBar：标签、数值、自定义数值文字", () => {
    render(<ProgressBar label="存储空间" value={9.2} maxValue={10} valueLabel="9.2 GB / 10 GB" />);
    const bar = screen.getByRole("progressbar", { name: "存储空间" });
    expect(bar.getAttribute("aria-valuenow")).toBe("9.2");
    expect(bar.getAttribute("aria-valuetext")).toBe("9.2 GB / 10 GB");
  });

  it("ScrollArea：写了 aria-label 才是可聚焦的 region", () => {
    const { rerender } = render(<ScrollArea>内容</ScrollArea>);
    expect(screen.queryByRole("region")).toBeNull();
    rerender(<ScrollArea aria-label="构建日志">内容</ScrollArea>);
    expect(screen.getByRole("region", { name: "构建日志" }).getAttribute("tabindex")).toBe("0");
  });
});
