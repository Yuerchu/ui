/*
 * Cascader：显示路径、点选逐级展开、选到最后一级完成、搜索完整路径、异步加载和失败重试、只选到中间一级、键盘 → ←。
 */
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { CascaderNode } from "../src/components/cascader/cascader";
import { Cascader } from "../src/components/cascader/cascader";

afterEach(cleanup);

const TREE: CascaderNode[] = [
  { id: "zj", label: "浙江", children: [{ id: "hz", label: "杭州", children: [{ id: "xh", label: "西湖区" }, { id: "bj", label: "滨江区" }] }] },
  { id: "gd", label: "广东", children: [{ id: "gz", label: "广州", children: [{ id: "th", label: "天河区" }] }] },
];

const open = () => fireEvent.click(screen.getByRole("button", { name: /地区/ }));

describe("Cascader", () => {
  it("触发器显示路径；点选逐级展开，选到最后一级完成", async () => {
    const onChange = vi.fn();
    render(<Cascader label="地区" options={TREE} defaultValue={["zj", "hz", "xh"]} onChange={onChange} />);
    expect(screen.getByRole("button", { name: /地区/ }).textContent).toContain("浙江 / 杭州 / 西湖区");
    open();
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getAllByRole("listbox")).toHaveLength(3);
    fireEvent.click(within(dialog).getByRole("option", { name: "广东" }));
    expect(within(dialog).getAllByRole("listbox")).toHaveLength(2);
    fireEvent.click(within(dialog).getByRole("option", { name: "广州" }));
    fireEvent.click(within(dialog).getByRole("option", { name: "天河区" }));
    expect(onChange).toHaveBeenCalledWith(["gd", "gz", "th"], expect.any(Array));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("button", { name: /地区/ }).textContent).toContain("广东 / 广州 / 天河区");
  });

  it("搜索完整路径，选中即完成", () => {
    const onChange = vi.fn();
    render(<Cascader label="地区" options={TREE} onChange={onChange} />);
    open();
    fireEvent.change(screen.getByRole("searchbox", { name: "搜索" }), { target: { value: "天河" } });
    const results = screen.getByRole("listbox", { name: "搜索结果" });
    expect(within(results).getAllByRole("option").map((o) => o.textContent)).toEqual(["广东 / 广州 / 天河区"]);
    fireEvent.click(within(results).getByRole("option"));
    expect(onChange).toHaveBeenCalledWith(["gd", "gz", "th"], expect.any(Array));
  });

  it("异步加载，失败时可以重试", async () => {
    const loadChildren = vi
      .fn()
      .mockRejectedValueOnce(new Error("x"))
      .mockResolvedValueOnce([{ id: "a1", label: "一组", isLeaf: true }]);
    render(<Cascader label="地区" options={[{ id: "a", label: "工程部" }]} loadChildren={loadChildren} />);
    open();
    fireEvent.click(screen.getByRole("option", { name: "工程部" }));
    expect((await screen.findByRole("alert")).textContent).toContain("加载失败");
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(await screen.findByRole("option", { name: "一组" })).toBeTruthy();
    expect(loadChildren).toHaveBeenCalledTimes(2);
  });

  it("allowsParentSelection：可以只选到中间一级", () => {
    const onChange = vi.fn();
    render(<Cascader label="地区" options={TREE} onChange={onChange} allowsParentSelection />);
    open();
    fireEvent.click(screen.getByRole("option", { name: "浙江" }));
    fireEvent.click(screen.getByRole("button", { name: "就选“浙江”" }));
    expect(onChange).toHaveBeenCalledWith(["zj"], expect.any(Array));
  });

  it("键盘：→ 打开下一级（← 只移动焦点，下一级仍然显示；焦点的移动在 e2e 里测）", () => {
    render(<Cascader label="地区" options={TREE} />);
    open();
    const zj = screen.getByRole("option", { name: "浙江" });
    act(() => zj.focus());
    fireEvent.keyDown(zj, { key: "ArrowRight" });
    expect(screen.getAllByRole("listbox").map((l) => l.getAttribute("aria-label"))).toEqual(["地区", "浙江"]);
  });
});
