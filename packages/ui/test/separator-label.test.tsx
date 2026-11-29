/*
 * Separator 带文字：渲染成一行（不是 hr），文字读屏能读到，两边的线不读成分隔符；没有文字时照旧是 separator。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Separator } from "../src/components/separator/separator";

afterEach(cleanup);

describe("Separator label", () => {
  it("有文字：文字可读，没有 separator 角色；对齐方式写在 data 属性上", () => {
    const { container } = render(<Separator label="或" labelAlign="start" />);
    expect(screen.getByText("或")).toBeTruthy();
    expect(screen.queryByRole("separator")).toBeNull();
    expect(container.firstElementChild!.getAttribute("data-label-align")).toBe("start");
  });

  it("没有文字：还是 separator", () => {
    render(<Separator />);
    expect(screen.getByRole("separator")).toBeTruthy();
  });

  it("竖线忽略文字", () => {
    render(<Separator orientation="vertical" label="或" />);
    expect(screen.getByRole("separator")).toBeTruthy();
    expect(screen.queryByText("或")).toBeNull();
  });
});
