/*
 * Card：有标题时是带名称的 article；传入 href 时标题是唯一的链接。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "../src/components/button/button";
import { Card } from "../src/components/card/card";

afterEach(cleanup);

describe("Card", () => {
  it("有标题时是 article，名称是标题", () => {
    render(<Card heading="项目名称">内容</Card>);
    const article = screen.getByRole("article", { name: "项目名称" });
    expect(article.querySelector("h3")?.textContent).toBe("项目名称");
  });

  it("没有标题时是普通 div", () => {
    const { container } = render(<Card>1,284,302</Card>);
    expect(screen.queryByRole("article")).toBeNull();
    expect(container.firstElementChild?.tagName).toBe("DIV");
  });

  it("href：标题是唯一的链接，操作按钮单独存在", () => {
    render(
      <Card heading="华东光伏 01 号站" href="/p/web" actions={<Button size="sm">重新部署</Button>}>
        运行中
      </Card>,
    );
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]!.textContent).toBe("华东光伏 01 号站");
    expect(links[0]!.getAttribute("href")).toBe("/p/web");
    expect(screen.getByRole("button", { name: "重新部署" })).toBeTruthy();
  });
});
