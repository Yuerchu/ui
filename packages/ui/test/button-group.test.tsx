/*
 * ButtonGroup：role="group" 和名称；组里的按钮默认 secondary、跟组的尺寸；按钮自己写的优先；isDisabled 禁用整组。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { ButtonGroup, computeBorderRipple, RIPPLE_PUSH_PX } from "../src/components/button-group/button-group";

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

  it("computeBorderRipple：点击点不动，两侧近邻向外推开并随距离衰减与延迟，减弱动效为 0", () => {
    expect(computeBorderRipple(1, 1)).toEqual({ offset: 0, delay: 0 });
    expect(computeBorderRipple(0, 1).offset).toBe(-RIPPLE_PUSH_PX);
    expect(computeBorderRipple(2, 1).offset).toBe(RIPPLE_PUSH_PX);
    expect(computeBorderRipple(2, 1).delay).toBe(0);
    // 隔一个按钮衰减并延迟传递
    const far = computeBorderRipple(3, 1);
    expect(far.offset).toBeCloseTo(RIPPLE_PUSH_PX * 0.54, 4);
    expect(far.delay).toBeGreaterThan(0);
    // RTL 方向取反
    expect(computeBorderRipple(2, 1, -1).offset).toBe(-RIPPLE_PUSH_PX);
    // 减弱动效倍率 0：无位移
    expect(computeBorderRipple(2, 1, 1, 0)).toEqual({ offset: 0, delay: 0 });
  });
});
