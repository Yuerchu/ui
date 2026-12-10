/*
 * SplitButton：左右两半分别触发主操作与弹出菜单；menuLabel 给右侧触发器和菜单命名；isDisabled 和 isPending 同步锁定下拉区。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MenuItem } from "../src/components/menu/menu";
import { SplitButton } from "../src/components/split-button/split-button";

afterEach(cleanup);

describe("SplitButton", () => {
  it("左侧触发主操作，右侧展开菜单并响应选项", async () => {
    const onPress = vi.fn();
    const onAction = vi.fn();
    render(
      <SplitButton
        onPress={onPress}
        onAction={onAction}
        menuLabel="更多发布方式"
        menu={
          <>
            <MenuItem id="notify">发布并通知</MenuItem>
            <MenuItem id="draft">保存草稿</MenuItem>
          </>
        }
      >
        发布
      </SplitButton>,
    );

    expect(screen.getByRole("group", { name: "发布" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "发布" }));
    expect(onPress).toHaveBeenCalledTimes(1);

    const trigger = screen.getByRole("button", { name: "更多发布方式" });
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(trigger);
    expect(trigger.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(await screen.findByRole("menuitem", { name: "保存草稿" }));
    expect(onAction).toHaveBeenCalledWith("draft");
  });

  it("isDisabled 禁用整组，isPending 同时禁用下拉触发按钮", () => {
    const { rerender } = render(
      <SplitButton isDisabled menuLabel="更多操作" menu={<MenuItem id="a">选项</MenuItem>}>
        提交
      </SplitButton>,
    );
    for (const button of screen.getAllByRole("button")) {
      expect((button as HTMLButtonElement).disabled).toBe(true);
    }

    rerender(
      <SplitButton isPending menuLabel="更多操作" menu={<MenuItem id="a">选项</MenuItem>}>
        提交
      </SplitButton>,
    );
    expect((screen.getByRole("button", { name: "更多操作" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
