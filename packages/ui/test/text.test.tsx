import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Text } from "../src/components/text/text";

afterEach(cleanup);

describe("Text", () => {
  it("默认渲染为 p 并设置 body / regular / default", () => {
    render(<Text>正文内容</Text>);
    const el = screen.getByText("正文内容");
    expect(el.tagName).toBe("P");
    expect(el.getAttribute("data-size")).toBe("body");
    expect(el.getAttribute("data-weight")).toBe("regular");
    expect(el.getAttribute("data-tone")).toBe("default");
  });

  it("支持 as、size、weight、tone、truncate 与 role 透传", () => {
    render(
      <Text as="span" size="small" weight="medium" tone="danger" role="alert" truncate>
        校验失败
      </Text>,
    );
    const el = screen.getByRole("alert");
    expect(el.tagName).toBe("SPAN");
    expect(el.getAttribute("data-size")).toBe("small");
    expect(el.getAttribute("data-weight")).toBe("medium");
    expect(el.getAttribute("data-tone")).toBe("danger");
    expect(el.hasAttribute("data-truncate")).toBe(true);
  });
});
