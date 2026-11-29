/*
 * IconMorph：对读屏隐藏、不可聚焦；状态写在 data-active 上，四组都能渲染。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { IconMorph } from "../src/components/icon-morph/icon-morph";

afterEach(cleanup);

describe("IconMorph", () => {
  it.each(["menu", "plus", "chevron", "play"] as const)("%s：aria-hidden、不可聚焦，切换状态时 data-active 跟着变", (icon) => {
    const { container, rerender } = render(<IconMorph icon={icon} isActive={false} />);
    const svg = container.querySelector("svg")!;
    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("focusable")).toBe("false");
    expect(svg.dataset.active).toBeUndefined();
    expect(svg.querySelectorAll("path").length).toBeGreaterThan(0);
    rerender(<IconMorph icon={icon} isActive />);
    expect(svg.dataset.active).toBe("true");
  });
});
