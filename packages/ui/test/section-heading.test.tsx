/*
 * SectionHeading：标题级别跟 level，外观跟 size；小标签和引导段落可选。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SectionHeading } from "../src/components/section-heading/section-heading";

afterEach(cleanup);

describe("SectionHeading", () => {
  it("level 决定标题级别，size 决定外观", () => {
    const { container } = render(<SectionHeading level={1} size="hero" heading="把决定留下来" />);
    expect(screen.getByRole("heading", { level: 1, name: "把决定留下来" })).toBeTruthy();
    expect(container.querySelector("header")?.dataset.size).toBe("hero");
  });

  it("默认 h2、section、居中；没写小标签和引导段落就不渲染", () => {
    const { container } = render(<SectionHeading heading="定价" />);
    expect(screen.getByRole("heading", { level: 2 })).toBeTruthy();
    const header = container.querySelector("header")!;
    expect([header.dataset.size, header.dataset.align]).toEqual(["section", "center"]);
    expect(header.querySelectorAll("p")).toHaveLength(0);
  });

  it("小标签在标题前面，不是标题的一部分", () => {
    render(<SectionHeading eyebrow="定价" heading="按团队大小付费" lead="随时可以取消。" />);
    expect(screen.getByRole("heading").textContent).toBe("按团队大小付费");
    expect(screen.getByText("定价").compareDocumentPosition(screen.getByRole("heading")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
