/*
 * EmptyState：标题级别、图标对读屏隐藏、操作按钮。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { EmptyState } from "../src/components/empty-state/empty-state";

afterEach(cleanup);

describe("EmptyState", () => {
  it("标题级别、图标隐藏、操作", () => {
    const { container } = render(
      <EmptyState heading="还没有部署" headingLevel={3} icon={<svg />} description="连接仓库后自动部署。" actions={<Button>连接仓库</Button>} />,
    );
    expect(screen.getByRole("heading", { level: 3, name: "还没有部署" })).toBeTruthy();
    expect(container.querySelector(".ui-empty-state__icon")!.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByRole("button", { name: "连接仓库" })).toBeTruthy();
  });
});
