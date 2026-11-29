/*
 * Tooltip：键盘聚焦时显示、aria-describedby 关联、Esc 关闭。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CopyIcon } from "../src/lib/icons";
import { Button } from "../src/components/button/button";
import { Tooltip, TooltipTrigger } from "../src/components/tooltip/tooltip";

afterEach(cleanup);

const Example = () => (
  <TooltipTrigger>
    <Button variant="ghost" icon={<CopyIcon />} aria-label="复制链接" />
    <Tooltip>复制链接 · ⌘C</Tooltip>
  </TooltipTrigger>
);

const focusWithKeyboard = (el: HTMLElement) => {
  // React Aria 只在键盘交互后把聚焦当成"键盘聚焦"
  fireEvent.keyDown(document.body, { key: "Tab" });
  fireEvent.keyUp(document.body, { key: "Tab" });
  act(() => el.focus());
};

describe("Tooltip", () => {
  it("键盘聚焦时立即显示，并通过 aria-describedby 关联", () => {
    render(<Example />);
    const button = screen.getByRole("button", { name: "复制链接" });
    focusWithKeyboard(button);
    const tip = screen.getByRole("tooltip");
    expect(tip.textContent).toBe("复制链接 · ⌘C");
    expect(button.getAttribute("aria-describedby")).toBe(tip.id);
  });

  it("Esc 关闭，焦点不动", () => {
    render(<Example />);
    const button = screen.getByRole("button", { name: "复制链接" });
    focusWithKeyboard(button);
    fireEvent.keyDown(button, { key: "Escape" });
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  it("不显示时不写 aria-describedby", () => {
    render(<Example />);
    expect(screen.getByRole("button", { name: "复制链接" }).hasAttribute("aria-describedby")).toBe(false);
  });
});
