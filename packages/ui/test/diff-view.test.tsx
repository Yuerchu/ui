/*
 * DiffView：按行比较、行号、增删数、读屏文字；没改的行折起来，点“展开”看全部；两段一样时“没有改动”；左右两列成对排。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DiffView } from "../src/components/diff-view/diff-view";

afterEach(cleanup);

const OLD = Array.from({ length: 20 }, (_, i) => `line ${i + 1}`).join("\n");
const NEW = OLD.replace("line 10", "line ten");

describe("DiffView", () => {
  it("改了一行：一删一增，行号正确，增删数和读屏文字", () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} filename="a.txt" />);
    const del = container.querySelector('.ui-diff__row[data-type="del"]')!;
    const add = container.querySelector('.ui-diff__row[data-type="add"]')!;
    expect(del.textContent).toContain("删除：line 10");
    expect(add.textContent).toContain("新增：line ten");
    expect(del.querySelectorAll(".ui-diff__num")[0]!.textContent).toBe("10");
    expect(add.querySelectorAll(".ui-diff__num")[1]!.textContent).toBe("10");
    expect(screen.getByText("新增 1 行，删除 1 行")).toBeTruthy();
    expect(screen.getByRole("region", { name: "a.txt" })).toBeTruthy();
  });

  it("没改的行只留前后 3 行，其余折起来；点展开后都显示", () => {
    const { container } = render(<DiffView oldText={OLD} newText={NEW} />);
    // 第 10 行改了：保留 7–9、11–13，折起 1–6 和 14–20
    expect(screen.getByRole("button", { name: "展开 6 行未改动内容" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "展开 7 行未改动内容" })).toBeTruthy();
    expect(container.querySelectorAll(".ui-diff__row").length).toBe(8);
    act(() => void fireEvent.click(screen.getByRole("button", { name: "展开 6 行未改动内容" })));
    expect(container.querySelectorAll(".ui-diff__row").length).toBe(14);
  });

  it("两段一样：没有改动", () => {
    render(<DiffView oldText="a" newText="a" />);
    expect(screen.getByText("没有改动")).toBeTruthy();
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("左右两列：删除和新增排在同一行", () => {
    const { container } = render(<DiffView oldText={"a\nb\nc"} newText={"a\nB\nc\nd"} layout="split" context={5} />);
    const rows = [...container.querySelectorAll(".ui-diff__row")];
    expect(rows).toHaveLength(4);
    const changed = rows[1]!;
    expect(changed.querySelector('.ui-diff__code[data-type="del"]')!.textContent).toContain("b");
    expect(changed.querySelector('.ui-diff__code[data-type="add"]')!.textContent).toContain("B");
    // 只有新增的一行：左边留空
    expect(rows[3]!.querySelector(".ui-diff__code[data-empty]")).not.toBeNull();
  });
});

describe("DiffView 末尾换行", () => {
  it("最后一行没有换行、后面追加了内容：这一行不算改动", () => {
    render(<DiffView oldText={"a\nb"} newText={"a\nb\nc"} />);
    const dels = document.querySelectorAll('.ui-diff__code[data-type="del"]');
    const adds = document.querySelectorAll('.ui-diff__code[data-type="add"]');
    expect(dels.length).toBe(0);
    expect(adds.length).toBe(1);
  });
});
