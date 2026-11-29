/*
 * ProgressCircle：progressbar 的名称和数值；弧长按百分比；中间的数值只在 lg 显示；不确定进度没有数值。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProgressCircle } from "../src/components/progress-circle/progress-circle";

afterEach(cleanup);

describe("ProgressCircle", () => {
  it("名称和数值", () => {
    render(<ProgressCircle value={40} aria-label="正在上传" />);
    const bar = screen.getByRole("progressbar", { name: "正在上传" });
    expect(bar.getAttribute("aria-valuenow")).toBe("40");
    expect(bar.getAttribute("aria-valuetext")).toBe("40%");
    expect(bar.querySelector(".ui-progress-circle__fill")!.getAttribute("stroke-dashoffset")).toBe("60");
  });

  it("中间的数值只在 lg 显示", () => {
    const { rerender } = render(<ProgressCircle value={80} showValueLabel aria-label="进度" />);
    expect(document.querySelector(".ui-progress-circle__value")).toBeNull();
    rerender(<ProgressCircle size="lg" value={80} showValueLabel aria-label="进度" />);
    expect(document.querySelector(".ui-progress-circle__value")!.textContent).toBe("80%");
  });

  it("不确定进度：没有 aria-valuenow，弧在转", () => {
    render(<ProgressCircle isIndeterminate aria-label="正在连接" />);
    const bar = screen.getByRole("progressbar", { name: "正在连接" });
    expect(bar.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar.querySelector("svg")!.hasAttribute("data-indeterminate")).toBe(true);
  });
});
