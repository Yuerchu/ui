/*
 * Breadcrumbs：nav 名称、有序列表、最后一项是当前页且不能点、分隔符数量。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Breadcrumb, Breadcrumbs } from "../src/components/breadcrumbs/breadcrumbs";

afterEach(cleanup);

describe("Breadcrumbs", () => {
  it("nav + 有序列表，最后一项是当前页", () => {
    const { container } = render(
      <Breadcrumbs>
        <Breadcrumb href="/t">团队</Breadcrumb>
        <Breadcrumb href="/t/p">项目</Breadcrumb>
        <Breadcrumb>设置</Breadcrumb>
      </Breadcrumbs>,
    );
    const nav = screen.getByRole("navigation", { name: "面包屑" });
    expect(nav.querySelector("ol")!.children).toHaveLength(3);
    const current = screen.getByText("设置").closest("[aria-current]");
    expect(current?.getAttribute("aria-current")).toBe("page");
    expect(screen.getAllByRole("link").map((l) => l.textContent)).toEqual(["团队", "项目", "设置"]);
    expect(screen.getByRole("link", { name: "设置" }).getAttribute("aria-disabled")).toBe("true");
    expect(container.querySelectorAll(".ui-breadcrumbs__separator")).toHaveLength(2);
  });
});
