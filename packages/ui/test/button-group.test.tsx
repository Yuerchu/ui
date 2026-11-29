/*
 * ButtonGroup：role="group" 和名称；组里的按钮默认 secondary、跟组的尺寸；按钮自己写的优先；isDisabled 禁用整组。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { ButtonGroup } from "../src/components/button-group/button-group";

afterEach(cleanup);

describe("ButtonGroup", () => {
  it("是带名称的 group；按钮默认 secondary、跟组的尺寸，自己写的优先", () => {
    render(
      <ButtonGroup aria-label="对齐方式" size="sm">
        <Button>左</Button>
        <Button size="lg" variant="ghost">
          中
        </Button>
      </ButtonGroup>,
    );
    expect(screen.getByRole("group", { name: "对齐方式" })).toBeTruthy();
    const left = screen.getByRole("button", { name: "左" });
    expect(left.dataset.variant).toBe("secondary");
    expect(left.dataset.size).toBe("sm");
    const mid = screen.getByRole("button", { name: "中" });
    expect(mid.dataset.variant).toBe("ghost");
    expect(mid.dataset.size).toBe("lg");
  });

  it("isDisabled 禁用组里所有按钮", () => {
    render(
      <ButtonGroup aria-label="已锁定" isDisabled>
        <Button>编辑</Button>
        <Button>删除</Button>
      </ButtonGroup>,
    );
    for (const b of screen.getAllByRole("button")) expect((b as HTMLButtonElement).disabled).toBe(true);
  });

  it("不在组里的按钮不受影响（默认 primary、md）", () => {
    render(<Button>保存</Button>);
    const b = screen.getByRole("button", { name: "保存" });
    expect(b.dataset.variant).toBe("primary");
    expect(b.dataset.size).toBe("md");
  });
});
