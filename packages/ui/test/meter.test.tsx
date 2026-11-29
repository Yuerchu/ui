/*
 * Meter：role=meter、数值文字、阈值换色。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Meter } from "../src/components/meter/meter";

afterEach(cleanup);

describe("Meter", () => {
  it("role=meter，名称是标签，数值文字是 valueLabel", () => {
    render(<Meter label="存储空间" value={6.2} maxValue={20} valueLabel="6.2 GB / 20 GB" />);
    const meter = screen.getByRole("meter", { name: "存储空间" });
    expect(meter.getAttribute("aria-valuetext")).toBe("6.2 GB / 20 GB");
    expect(meter.querySelector(".ui-meter__fill")!.getAttribute("data-tone")).toBeNull();
  });

  it("超过阈值时换成警告 / 危险色", () => {
    const tone = (value: number) => {
      const { container, unmount } = render(<Meter aria-label="配额" value={value} warningAt={0.8} dangerAt={0.95} />);
      const result = container.querySelector(".ui-meter__fill")!.getAttribute("data-tone");
      unmount();
      return result;
    };
    expect([tone(50), tone(80), tone(94), tone(95), tone(100)]).toEqual([null, "warning", "warning", "danger", "danger"]);
  });
});
