/*
 * Tabs collapse：容器比 collapse 窄时，标签栏换成下拉，选中仍切换面板。
 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "../src/components/tabs/tabs";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Tabs collapse", () => {
  it("容器比 collapse 窄时显示下拉", () => {
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(200);
    render(
      <Tabs>
        <TabList aria-label="项目分区" collapse={420}>
          <Tab id="general">常规</Tab>
          <Tab id="members">成员</Tab>
        </TabList>
        <TabPanel id="general">常规内容</TabPanel>
        <TabPanel id="members">成员内容</TabPanel>
      </Tabs>,
    );
    act(() => {});
    expect(screen.getByRole("button", { name: /项目分区/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /常规/ })).toBeTruthy();
  });
});
