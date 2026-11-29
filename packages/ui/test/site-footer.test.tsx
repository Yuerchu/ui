/*
 * SiteFooter：footer + 带名称的 nav；每列是以小标题命名的列表，小标题不是 heading。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiteFooter } from "../src/components/site-footer/site-footer";

afterEach(cleanup);

describe("SiteFooter", () => {
  it("nav 名称、每列以小标题命名，不出现标题", () => {
    render(
      <SiteFooter
        columns={[{ heading: "产品", links: [{ label: "定价", href: "/pricing" }] }]}
        copyright="© 2026 示例"
        legal={[{ label: "隐私政策", href: "/privacy" }]}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "页脚" });
    const list = within(nav).getByRole("list", { name: "产品" });
    expect(within(list).getByRole("link", { name: "定价" })).toBeTruthy();
    expect(screen.queryAllByRole("heading")).toHaveLength(0);
    expect(screen.getByRole("contentinfo")).toBeTruthy();
  });
});
