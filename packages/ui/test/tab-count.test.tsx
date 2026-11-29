/*
 * Tab 的 count：数字显示在文字后面，超过 99 显示 99+，0 也显示；读屏名称里带上数字；不传不显示。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tab, TabList, TabPanel, Tabs } from "../src/components/tabs/tabs";

afterEach(cleanup);

describe("Tab count", () => {
  it("数字、99+、0、不传", () => {
    render(
      <Tabs>
        <TabList aria-label="通知">
          <Tab id="a" count={3}>
            未读
          </Tab>
          <Tab id="b" count={128}>
            提到我
          </Tab>
          <Tab id="c" count={0}>
            草稿
          </Tab>
          <Tab id="d">全部</Tab>
        </TabList>
        <TabPanel id="a">a</TabPanel>
        <TabPanel id="b">b</TabPanel>
        <TabPanel id="c">c</TabPanel>
        <TabPanel id="d">d</TabPanel>
      </Tabs>,
    );
    expect(screen.getByRole("tab", { name: /未读\s*3/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /提到我\s*99\+/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /草稿\s*0/ })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "全部" }).querySelector(".ui-tab__count")).toBeNull();
  });
});
