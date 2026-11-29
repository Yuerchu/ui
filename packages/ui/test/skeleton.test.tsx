/*
 * Skeleton：对读屏隐藏、多行的行数、尺寸变量。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Skeleton } from "../src/components/skeleton/skeleton";
import { duration, stagger } from "../src/lib/motion-tokens";

afterEach(cleanup);

describe("Skeleton", () => {
  it("对读屏隐藏；多行时有对应行数", () => {
    const { container } = render(<Skeleton lines={3} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelectorAll(".ui-skeleton__line")).toHaveLength(3);
  });

  it("数字尺寸换成 px，字符串原样", () => {
    const { container } = render(<Skeleton shape="rect" width="60%" height={96} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.getPropertyValue("--ui-skeleton-width")).toBe("60%");
    expect(root.style.getPropertyValue("--ui-skeleton-height")).toBe("96px");
  });

  it("多行：闪光一行比一行晚 stagger.line，超过一个周期从头再来", () => {
    const { container } = render(<Skeleton lines={25} />);
    const lags = [...container.querySelectorAll<HTMLElement>(".ui-skeleton__line")].map((l) => l.style.getPropertyValue("--ui-skeleton-lag"));
    expect(lags[0]).toBe("0ms");
    expect(lags[1]).toBe(`${stagger.line}ms`);
    const perCycle = duration.shimmer / stagger.line;
    expect(lags[perCycle]).toBe("0ms");
  });
});
