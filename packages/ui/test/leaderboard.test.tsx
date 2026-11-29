/*
 * Leaderboard：有序列表命名、名次隐藏和前三名标记、紧凑分数和单位、“你”、榜外的自己。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Leaderboard } from "../src/components/leaderboard/leaderboard";

afterEach(cleanup);

const ENTRIES = [
  { id: "a", name: "骆川", href: "/u/a", score: 48210 },
  { id: "b", name: "宋砚秋", score: 31800 },
  { id: "c", name: "秦芷", score: 27450 },
  { id: "d", name: "贺泽宇", score: 9120 },
];

describe("Leaderboard", () => {
  it("有序列表、名次、分数、链接、你", () => {
    render(<Leaderboard aria-label="积分排行" entries={ENTRIES} unit="积分" currentId="d" />);
    const list = screen.getByRole("list", { name: "积分排行" });
    expect(list.tagName).toBe("OL");
    const rows = within(list).getAllByRole("listitem");
    expect(rows[0]!.querySelector(".ui-leaderboard__rank [aria-hidden]")!.textContent).toBe("1");
    expect(rows[2]!.querySelector("[data-top]")).toBeTruthy();
    expect(rows[3]!.querySelector("[data-top]")).toBeNull();
    expect(rows[0]!.querySelector(".ui-leaderboard__score")!.textContent).toBe("4.8万 积分");
    expect(within(rows[0]!).getByRole("link", { name: "骆川" }).getAttribute("href")).toBe("/u/a");
    expect(rows[3]!.hasAttribute("data-current")).toBe(true);
    expect(within(rows[3]!).getByText("你")).toBeTruthy();
  });

  it("自己不在榜内：最后接一行，名次写成文字", () => {
    const { container } = render(<Leaderboard entries={ENTRIES.slice(0, 2)} currentId="me" current={{ id: "me", name: "方知行", score: 320, rank: 128 }} />);
    const outside = container.querySelector("[data-outside]")!;
    expect(outside.closest("ol")).toBeNull();
    expect(outside.querySelector(".ui-leaderboard__rank")!.textContent).toBe("128第 128 名");
    expect(within(outside as HTMLElement).getByText("你")).toBeTruthy();
  });

  it("自己在榜内时不再接最后一行", () => {
    const { container } = render(<Leaderboard entries={ENTRIES} currentId="b" current={{ id: "b", name: "宋砚秋", score: 31800, rank: 2 }} />);
    expect(container.querySelector("[data-outside]")).toBeNull();
  });
});
