/*
 * Tabs：tablist / tab / tabpanel 的关联、方向键切换、指示条只在选中的标签里。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "../src/components/tabs/tabs";

afterEach(cleanup);

const Example = () => (
  <Tabs>
    <TabList aria-label="项目设置">
      <Tab id="general">常规</Tab>
      <Tab id="members">成员</Tab>
      <Tab id="billing" isDisabled>
        账单
      </Tab>
    </TabList>
    <TabPanel id="general">常规设置</TabPanel>
    <TabPanel id="members">成员设置</TabPanel>
    <TabPanel id="billing">账单设置</TabPanel>
  </Tabs>
);

describe("Tabs", () => {
  it("面板通过 aria-labelledby 关联当前标签", () => {
    render(<Example />);
    const tab = screen.getByRole("tab", { name: "常规" });
    expect(tab.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").getAttribute("aria-labelledby")).toBe(tab.id);
  });

  it("→ 切换到下一个标签，跳过禁用的标签后回到第一个", () => {
    render(<Example />);
    const first = screen.getByRole("tab", { name: "常规" });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "ArrowRight" });
    const second = screen.getByRole("tab", { name: "成员" });
    expect(second.getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("tabpanel").textContent).toBe("成员设置");
    fireEvent.keyDown(second, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "常规" }).getAttribute("aria-selected")).toBe("true");
  });

  it("指示条只有一个，对读屏隐藏；有选中标签时显示", async () => {
    const { container } = render(<Example />);
    // 标签由 React Aria 的集合分两轮渲染出来，指示条在 MutationObserver 回调里定位
    await act(async () => {});
    const indicators = container.querySelectorAll(".ui-tab-list__indicator");
    expect(indicators).toHaveLength(1);
    expect(indicators[0]!.getAttribute("aria-hidden")).toBe("true");
    expect((indicators[0] as HTMLElement).hidden).toBe(false);
  });
});
