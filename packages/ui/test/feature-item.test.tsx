/*
 * FeatureItem：标题级别、图标对读屏隐藏、排列方式。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FeatureItem } from "../src/components/feature-item/feature-item";

afterEach(cleanup);

describe("FeatureItem", () => {
  it("默认 h3、图标在上；图标对读屏隐藏", () => {
    const { container } = render(<FeatureItem icon={<svg />} heading="自动整理" description="说明" />);
    expect(screen.getByRole("heading", { level: 3, name: "自动整理" })).toBeTruthy();
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.layout).toBe("stack");
    expect(root.querySelector(".ui-feature-item__icon")?.getAttribute("aria-hidden")).toBe("true");
  });
});
