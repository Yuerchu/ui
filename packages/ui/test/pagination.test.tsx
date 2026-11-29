/*
 * Pagination：页码范围、当前页、首尾禁用、链接模式。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Pagination, pageRange } from "../src/components/pagination/pagination";

afterEach(cleanup);

describe("Pagination", () => {
  it("页码范围", () => {
    expect(pageRange(1, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(pageRange(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pageRange(10, 20)).toEqual([1, "…", 9, 10, 11, "…", 20]);
    expect(pageRange(1, 20)).toEqual([1, 2, 3, 4, 5, "…", 20]);
    expect(pageRange(3, 20)).toEqual([1, 2, 3, 4, 5, "…", 20]);
    expect(pageRange(20, 20)).toEqual([1, "…", 16, 17, 18, 19, 20]);
    expect(pageRange(17, 20)).toEqual([1, "…", 16, 17, 18, 19, 20]);
    // 每种情况的项数一样，切换页码时分页条不会忽宽忽窄
    for (let p = 1; p <= 20; p++) {
      const r = pageRange(p, 20);
      expect(r).toHaveLength(7);
      expect(r).toContain(p);
      // "…"至少代替两页，不会只省掉一页
      r.forEach((x, i) => {
        if (x === "…") expect((r[i + 1] as number) - (r[i - 1] as number)).toBeGreaterThan(2);
      });
    }
  });

  it("当前页、名称、首页时上一页禁用、点击切换", () => {
    let page = 0;
    render(<Pagination page={1} totalPages={20} onChange={(p) => (page = p)} />);
    expect(screen.getByRole("navigation", { name: "分页" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "第 1 页" }).getAttribute("aria-current")).toBe("page");
    expect((screen.getByRole("button", { name: "上一页" }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "下一页" }));
    expect(page).toBe(2);
    fireEvent.click(screen.getByRole("button", { name: "第 20 页" }));
    expect(page).toBe(20);
  });

  it("getPageHref：页码是链接", () => {
    render(<Pagination page={2} totalPages={5} getPageHref={(p) => `/p?page=${p}`} />);
    expect(screen.getByRole("link", { name: "第 3 页" }).getAttribute("href")).toBe("/p?page=3");
    expect(screen.getByRole("link", { name: "下一页" }).getAttribute("href")).toBe("/p?page=3");
  });
});
