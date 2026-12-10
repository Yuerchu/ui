import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Grid } from "../src/components/grid/grid";
import { Stack } from "../src/components/stack/stack";

afterEach(cleanup);

describe("Stack", () => {
  it("默认纵向、间距 3、div 元素", () => {
    const { container } = render(
      <Stack>
        <span>A</span>
        <span>B</span>
      </Stack>,
    );
    const el = container.firstElementChild!;
    expect(el.tagName).toBe("DIV");
    expect(el.getAttribute("data-direction")).toBe("vertical");
    expect(el.getAttribute("data-gap")).toBe("3");
    expect(el.hasAttribute("data-wrap")).toBe(false);
  });

  it("支持 horizontal、align、justify、wrap 和语义标签", () => {
    const { container } = render(
      <Stack as="ul" direction="horizontal" gap={4} align="center" justify="between" wrap>
        <li>一</li>
      </Stack>,
    );
    const el = container.firstElementChild!;
    expect(el.tagName).toBe("UL");
    expect(el.getAttribute("data-direction")).toBe("horizontal");
    expect(el.getAttribute("data-gap")).toBe("4");
    expect(el.getAttribute("data-align")).toBe("center");
    expect(el.getAttribute("data-justify")).toBe("between");
    expect(el.hasAttribute("data-wrap")).toBe(true);
  });
});

describe("Grid", () => {
  it("默认单列且间距为 3", () => {
    const { container } = render(
      <Grid>
        <span>1</span>
      </Grid>,
    );
    const el = container.firstElementChild!;
    expect(el.getAttribute("data-gap")).toBe("3");
    expect(el.getAttribute("data-mode")).toBeNull();
  });

  it("支持固定列数和最小列宽自动填充", () => {
    const { container, rerender } = render(
      <Grid columns={3} gap={4} justifyItems="start">
        <span>1</span>
      </Grid>,
    );
    let el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("data-mode")).toBe("fixed");
    expect(el.style.getPropertyValue("--ui-grid-columns")).toBe("3");
    expect(el.getAttribute("data-justify-items")).toBe("start");

    rerender(
      <Grid minColumnWidth={220} gap={6}>
        <span>1</span>
      </Grid>,
    );
    el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute("data-mode")).toBe("auto");
    expect(el.style.getPropertyValue("--ui-grid-min")).toBe("220px");
  });
});
