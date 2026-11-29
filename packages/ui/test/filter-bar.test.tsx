/*
 * FilterBar：按钮摘要、多选不关闭菜单、单个条件的"清除"、"清除筛选"后焦点回到第一个条件、快速搜索。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { afterEach, describe, expect, it } from "vitest";
import { FilterBar, FilterMenu, matchesQuickFilter, useFilterParams } from "../src/components/filter-bar/filter-bar";
import { SearchField } from "../src/components/search-field/search-field";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

const OPTIONS = ["运行中", "构建中", "失败"].map((v) => ({ id: v, label: v }));

describe("FilterMenu", () => {
  it("按钮显示条件名和已选的值，超过两个写数量", () => {
    const { rerender } = render(<FilterMenu label="状态" options={OPTIONS} selectedKeys={[]} />);
    expect(screen.getByRole("button", { name: "状态" })).toBeTruthy();
    rerender(<FilterMenu label="状态" options={OPTIONS} selectedKeys={["失败", "运行中"]} />);
    // 按选项顺序，不按选择顺序
    expect(screen.getByRole("button", { name: "状态：运行中、失败" })).toBeTruthy();
    expect(screen.getByRole("button").hasAttribute("data-active")).toBe(true);
    rerender(<FilterMenu label="状态" options={OPTIONS} selectedKeys={["失败", "运行中", "构建中"]} />);
    expect(screen.getByRole("button", { name: "状态：3 项" })).toBeTruthy();
  });

  it("多选：选择后菜单不关闭；菜单底部的清除只清这个条件", () => {
    function Demo() {
      const [keys, setKeys] = useState<Set<Key>>(new Set());
      return <FilterMenu label="状态" options={OPTIONS} selectedKeys={keys} onSelectionChange={setKeys} />;
    }
    render(<Demo />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "失败" }));
    expect(screen.getByRole("menu")).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "构建中" }));
    expect(screen.getByRole("button", { name: "状态：构建中、失败", hidden: true })).toBeTruthy();
    fireEvent.click(screen.getByRole("menuitem", { name: "清除" }));
    expect(screen.getByRole("button", { name: "状态", hidden: true })).toBeTruthy();
  });

  it("单选：选了就关闭", () => {
    render(<FilterMenu label="时间" selectionMode="single" options={OPTIONS} />);
    fireEvent.click(screen.getByRole("button"));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "构建中" }));
    expect(screen.queryByRole("menu")).toBeNull();
    expect(screen.getByRole("button", { name: "时间：构建中" })).toBeTruthy();
  });
});

describe("FilterBar", () => {
  it("是一个有名称的 group；结果数是 live region", () => {
    render(
      <FilterBar aria-label="筛选部署记录" resultLabel="12 条结果">
        <SearchField aria-label="搜索" />
      </FilterBar>,
    );
    expect(screen.getByRole("group", { name: "筛选部署记录" })).toBeTruthy();
    expect(screen.getByText("12 条结果").getAttribute("aria-live")).toBe("polite");
    expect(screen.queryByRole("button", { name: "清除筛选" })).toBeNull();
  });

  it("清除筛选：调用 onClearAll，读出，焦点回到第一个条件", () => {
    resetAnnouncements();
    function Demo() {
      const [q, setQ] = useState("main");
      return (
        <FilterBar isFiltered={q !== ""} onClearAll={() => setQ("")}>
          <SearchField aria-label="搜索" value={q} onChange={setQ} />
        </FilterBar>
      );
    }
    render(<Demo />);
    act(() => screen.getByRole("button", { name: "清除筛选" }).focus());
    fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect((screen.getByRole("searchbox") as HTMLInputElement).value).toBe("");
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
    expect(screen.queryByRole("button", { name: "清除筛选" })).toBeNull();
    expect(lastAnnouncement()).toBe("已清除筛选");
  });
});

describe("matchesQuickFilter", () => {
  const row = ["dpl_001", "yunque-web", "失败", "main", null];
  it("每个词都要出现在某个字段里", () => {
    expect(matchesQuickFilter(row, "main 失败")).toBe(true);
    expect(matchesQuickFilter(row, "main 运行中")).toBe(false);
  });
  it("不区分大小写，空搜索词匹配全部，多余空格忽略", () => {
    expect(matchesQuickFilter(row, "YUNQUE")).toBe(true);
    expect(matchesQuickFilter(row, "   ")).toBe(true);
    expect(matchesQuickFilter(row, "  web   main ")).toBe(true);
  });
  it("一个词不能跨字段拼起来", () => {
    expect(matchesQuickFilter(["ab", "cd"], "bc")).toBe(false);
  });
});

describe("useFilterParams", () => {
  function Probe({ onReady }: { onReady: (api: ReturnType<typeof useFilterParams<{ q: "text"; s: "list"; d: "dateRange" }>>) => void }) {
    const api = useFilterParams({ q: "text", s: "list", d: "dateRange" });
    onReady(api);
    return null;
  }

  it("挂载后读出地址栏；改条件写回地址栏，空的去掉，别的参数保留", () => {
    window.history.replaceState(null, "", "/x?q=main&s=a,b&d=2026-11-01..2026-11-07&keep=1");
    let api!: ReturnType<typeof useFilterParams<{ q: "text"; s: "list"; d: "dateRange" }>>;
    render(<Probe onReady={(a) => (api = a)} />);
    expect(api[0].q).toBe("main");
    expect(api[0].s).toEqual(["a", "b"]);
    expect(api[0].d?.start.toString()).toBe("2026-11-01");
    act(() => api[1]({ q: "", s: ["c"] }));
    expect(window.location.search).toBe("?s=c&d=2026-11-01..2026-11-07&keep=1");
    act(() => api[2]());
    expect(window.location.search).toBe("?keep=1");
  });

  it("手改坏了的日期区间当作没有", () => {
    window.history.replaceState(null, "", "/x?d=2026-13-01..oops");
    let api!: ReturnType<typeof useFilterParams<{ d: "dateRange" }>>;
    function P() {
      api = useFilterParams({ d: "dateRange" });
      return null;
    }
    render(<P />);
    expect(api[0].d).toBeNull();
  });
});
