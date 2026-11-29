/*
 * Testimonial：figure + blockquote + figcaption；头像不重复读名字。
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Testimonial } from "../src/components/testimonial/testimonial";

afterEach(cleanup);

describe("Testimonial", () => {
  it("引言在 blockquote，说话的人在 figcaption；头像对读屏隐藏", () => {
    const { container } = render(<Testimonial quote="很好用" name="沈知秋" jobTitle="主理人" />);
    const figure = container.querySelector("figure")!;
    expect(figure.querySelector("blockquote")?.textContent).toBe("很好用");
    const caption = figure.querySelector("figcaption")!;
    expect(caption.textContent).toContain("沈知秋");
    expect(caption.textContent).toContain("主理人");
    expect(caption.querySelector(".ui-avatar")?.getAttribute("aria-hidden")).toBe("true");
  });
});
