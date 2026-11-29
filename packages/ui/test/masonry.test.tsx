import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Masonry } from "../src/components/masonry/masonry";
import { masonryLayout } from "../src/components/masonry/masonry-layout";

afterEach(cleanup);

describe("Masonry 几何", () => {
  it("依次放入最短列，同高时先放逻辑起点", () => {
    const result = masonryLayout([100, 200, 50, 80], 420, 200, 3, 20);
    expect(result.columns).toBe(2);
    expect(result.positions).toEqual([
      { top: 0, start: 0, width: 200 },
      { top: 0, start: 220, width: 200 },
      { top: 120, start: 0, width: 200 },
      { top: 190, start: 0, width: 200 },
    ]);
    expect(result.height).toBe(270);
  });

  it("窄于最小列宽时仍占满容器，变成单列", () => {
    const result = masonryLayout([100, 50], 180, 240, 3, 16);
    expect(result.columns).toBe(1);
    expect(result.positions).toEqual([
      { top: 0, start: 0, width: 180 },
      { top: 116, start: 0, width: 180 },
    ]);
    expect(result.height).toBe(166);
  });

  it("再宽也不超过 maxColumns", () => {
    const result = masonryLayout([100, 50, 40, 60], 1600, 100, 3, 20);
    expect(result.columns).toBe(3);
    expect(result.positions[3]!.top).toBe(60);
  });

  it("视觉顶部坐标不递减，同高时从逻辑起点开始", () => {
    const result = masonryLayout([30, 190, 90, 45, 180, 65, 100, 15], 640, 200, 3, 20);
    for (let i = 1; i < result.positions.length; i++) {
      const previous = result.positions[i - 1]!;
      const next = result.positions[i]!;
      expect(next.top).toBeGreaterThanOrEqual(previous.top);
      if (next.top === previous.top) expect(next.start).toBeGreaterThan(previous.start);
    }
  });

  it("追加内容不改变旧卡片的位置", () => {
    const before = masonryLayout([100, 90, 130], 420, 200, 3, 20);
    const after = masonryLayout([100, 90, 130, 25, 70], 420, 200, 3, 20);
    expect(after.positions.slice(0, 3)).toEqual(before.positions);
  });

  it("卡片增高后重新分配后续卡片", () => {
    const before = masonryLayout([50, 80, 100], 420, 200, 2, 20);
    const after = masonryLayout([150, 80, 100], 420, 200, 2, 20);
    expect(before.positions[2]!.start).toBe(0);
    expect(after.positions[2]!.start).toBe(220);
  });

  it("空列表高度为 0", () => {
    expect(masonryLayout([], 420, 200, 3, 20).height).toBe(0);
  });

  it("无效的列宽和列数立即报错", () => {
    for (const min of [0, -10, Infinity, NaN]) expect(() => masonryLayout([], 500, min, 3, 16)).toThrow();
    for (const max of [0, -1, 1.5]) expect(() => masonryLayout([], 500, 200, max, 16)).toThrow();
  });
});

describe("Masonry 列表结构", () => {
  it("直接输出有名称的列表，保留卡片原顺序", () => {
    render(<Masonry aria-label="笔记"><a href="#a">A</a><a href="#b">B</a></Masonry>);
    expect(screen.getByRole("list", { name: "笔记" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("link").map((item) => item.textContent)).toEqual(["A", "B"]);
  });

  it("追加内容不替换已有卡片 DOM", () => {
    const before = <a key="a" href="#a">A</a>;
    const view = render(<Masonry>{[before]}</Masonry>);
    const link = screen.getByRole("link", { name: "A" });
    view.rerender(<Masonry>{[before, <a key="b" href="#b">B</a>]}</Masonry>);
    expect(screen.getByRole("link", { name: "A" })).toBe(link);
  });
});
