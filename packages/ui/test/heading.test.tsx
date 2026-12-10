import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Heading } from "../src/components/heading/heading";

afterEach(cleanup);

describe("Heading", () => {
  it("默认输出 h2 并按 level 自动推导 size", () => {
    render(<Heading>总览</Heading>);
    const el = screen.getByRole("heading", { level: 2, name: "总览" });
    expect(el.tagName).toBe("H2");
    expect(el.getAttribute("data-size")).toBe("title-2");
    expect(el.getAttribute("data-tone")).toBe("default");
  });

  it("支持语义 level 与视觉 size 解耦", () => {
    render(
      <Heading level={2} size="title-3" tone="secondary" truncate>
        抽屉标题
      </Heading>,
    );
    const el = screen.getByRole("heading", { level: 2, name: "抽屉标题" });
    expect(el.getAttribute("data-size")).toBe("title-3");
    expect(el.getAttribute("data-tone")).toBe("secondary");
    expect(el.hasAttribute("data-truncate")).toBe(true);
  });

  it("h4–h6 默认映射到 headline 档位", () => {
    render(<Heading level={5}>子节</Heading>);
    const el = screen.getByRole("heading", { level: 5, name: "子节" });
    expect(el.getAttribute("data-size")).toBe("headline");
  });
});
