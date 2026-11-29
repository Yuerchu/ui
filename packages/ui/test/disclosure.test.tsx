/*
 * Disclosure / Accordion：标题级别、aria-expanded、until-found、一组里一次只展开一个。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Accordion, Disclosure } from "../src/components/disclosure/disclosure";

afterEach(cleanup);

const press = (el: HTMLElement) => {
  fireEvent.keyDown(el, { key: "Enter" });
  fireEvent.keyUp(el, { key: "Enter" });
};

describe("Disclosure", () => {
  it("标题按钮放在对应级别的 heading 里，收起的内容是 until-found", () => {
    render(
      <Disclosure heading="高级设置" level={4}>
        内容
      </Disclosure>,
    );
    const button = screen.getByRole("button", { name: "高级设置" });
    expect(button.closest("h4")).toBeTruthy();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const panel = document.getElementById(button.getAttribute("aria-controls")!)!;
    expect(panel.getAttribute("hidden")).toBe("until-found");
  });

  it("展开后 aria-expanded 为 true，内容可见", () => {
    render(<Disclosure heading="高级设置">内容</Disclosure>);
    const button = screen.getByRole("button", { name: "高级设置" });
    press(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(document.getElementById(button.getAttribute("aria-controls")!)!.hasAttribute("hidden")).toBe(false);
  });

  it("Accordion 默认一次只展开一个", () => {
    render(
      <Accordion defaultExpandedKeys={["a"]}>
        <Disclosure id="a" heading="甲">
          一
        </Disclosure>
        <Disclosure id="b" heading="乙">
          二
        </Disclosure>
      </Accordion>,
    );
    press(screen.getByRole("button", { name: "乙" }));
    expect(screen.getByRole("button", { name: "甲" }).getAttribute("aria-expanded")).toBe("false");
    expect(screen.getByRole("button", { name: "乙" }).getAttribute("aria-expanded")).toBe("true");
  });
});
