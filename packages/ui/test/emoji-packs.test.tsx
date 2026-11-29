/*
 * 自定义表情包：条目渲染、搜索（名称和关键词）、最近使用去重、懒加载和重试、方向键；
 * 以及 EmojiPicker 接入 packs 后的切换、onSelectItem 的类型区分、onSelect 不被自定义条目触发。
 */
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EmojiPicker } from "../src/components/emoji-picker/emoji-picker";
import { CustomPackPanel, trimRecent } from "../src/components/emoji-picker/emoji-packs";
import type { EmojiPack, EmojiPackItem } from "../src/components/emoji-picker/emoji-packs";

afterEach(cleanup);

const src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";
const items: EmojiPackItem[] = [
  { id: "like", label: "点赞", keywords: ["zan"], src },
  { id: "cheer", label: "加油", keywords: ["jiayou"], src },
  { id: "ack", label: "收到", keywords: ["shoudao"], src },
];
const pack: EmojiPack = { id: "team", label: "团队", items };
const cells = () => screen.getAllByRole("button", { name: /^(点赞|加油|收到)$/ });

describe("trimRecent", () => {
  it("按“包 id + 条目 id”去重，保留最新在前，最多 16 项", () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ packId: "team", id: `i${i}` }));
    const result = trimRecent([{ packId: "team", id: "a" }, { packId: "team", id: "a" }, { packId: "other", id: "a" }, ...many]);
    expect(result.slice(0, 3)).toEqual([{ packId: "team", id: "a" }, { packId: "other", id: "a" }, { packId: "team", id: "i0" }]);
    expect(result).toHaveLength(16);
  });
});

describe("CustomPackPanel", () => {
  it("按名称渲染图片按钮，选中时交出这一条", () => {
    const onSelect = vi.fn();
    render(<CustomPackPanel pack={pack} recent={[]} onSelect={onSelect} />);
    expect(cells()).toHaveLength(3);
    fireEvent.click(screen.getByRole("button", { name: "加油" }));
    expect(onSelect).toHaveBeenCalledWith(items[1]);
    // 图片本身不重复读名字，名字在按钮上
    expect(screen.getByRole("button", { name: "加油" }).querySelector("img")?.getAttribute("alt")).toBe("");
  });

  it("搜索按名称和关键词过滤，没有结果时显示空状态", () => {
    render(<CustomPackPanel pack={pack} recent={[]} onSelect={() => {}} />);
    const search = screen.getByRole("textbox", { name: "搜索表情" });
    fireEvent.change(search, { target: { value: "jiayou" } });
    expect(cells()).toHaveLength(1);
    fireEvent.change(search, { target: { value: "收到" } });
    expect(cells()).toHaveLength(1);
    fireEvent.change(search, { target: { value: "不存在" } });
    expect(screen.queryAllByRole("button", { name: /^(点赞|加油|收到)$/ })).toHaveLength(0);
    expect(screen.getByRole("status").textContent).toContain("没有匹配");
  });

  it("最近使用只显示这一包的条目，按受控列表为准", () => {
    render(<CustomPackPanel pack={pack} recent={[{ packId: "team", id: "ack" }, { packId: "other", id: "like" }, { packId: "team", id: "missing" }]} onSelect={() => {}} />);
    const recent = screen.getByRole("group", { name: "最近使用" });
    expect(within(recent).getAllByRole("button")).toHaveLength(1);
    expect(within(recent).getByRole("button", { name: "收到" })).toBeTruthy();
  });

  it("懒加载：先加载中，再显示条目；失败时有错误和重试", async () => {
    let calls = 0;
    const lazy: EmojiPack = {
      id: "lazy",
      label: "贴图",
      kind: "sticker",
      items: async () => {
        calls += 1;
        if (calls === 1) throw new Error("网络错误");
        return items;
      },
    };
    render(<CustomPackPanel pack={lazy} recent={[]} onSelect={() => {}} />);
    expect(screen.getByLabelText("正在加载表情")).toBeTruthy();
    await screen.findByRole("button", { name: "重试" });
    expect(screen.queryAllByRole("button", { name: /^(点赞|加油|收到)$/ })).toHaveLength(0);
    fireEvent.click(screen.getByRole("button", { name: "重试" }));
    await waitFor(() => expect(cells()).toHaveLength(3));
    expect(calls).toBe(2);
  });

  it("方向键在格子间移动，焦点只有一个 Tab 停点", () => {
    render(<CustomPackPanel pack={pack} recent={[]} onSelect={() => {}} />);
    const [first, second] = cells();
    expect(first!.tabIndex).toBe(0);
    expect(second!.tabIndex).toBe(-1);
    fireEvent.keyDown(first!, { key: "ArrowRight" });
    expect(document.activeElement).toBe(second);
    expect(second!.tabIndex).toBe(0);
    fireEvent.keyDown(second!, { key: "ArrowLeft" });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first!, { key: "End" });
    expect(document.activeElement).toBe(cells()[2]);
  });
});

describe("EmojiPicker 接入 packs", () => {
  const open = () => fireEvent.click(screen.getByRole("button", { name: "团队", pressed: false }));

  it("有 packs 时出现切换按钮；选中自定义条目只触发 onSelectItem，不触发 onSelect", () => {
    const onSelect = vi.fn();
    const onSelectItem = vi.fn();
    render(<EmojiPicker aria-label="选择表情" packs={[pack]} onSelect={onSelect} onSelectItem={onSelectItem} />);
    expect(screen.getByRole("group", { name: "表情包" })).toBeTruthy();
    open();
    fireEvent.click(screen.getByRole("button", { name: "点赞" }));
    expect(onSelect).not.toHaveBeenCalled();
    expect(onSelectItem).toHaveBeenCalledWith({ kind: "custom", packId: "team", id: "like", item: items[0] });
  });

  it("同一条选两次，最近使用里只有一条（按包 id + 条目 id 去重）", () => {
    render(<EmojiPicker aria-label="选择表情" packs={[pack]} onSelect={() => {}} />);
    open();
    const grid = () => within(screen.getByRole("group", { name: "团队" }));
    // 选中一次后最近使用里也有同名按钮，所以只在网格里点
    fireEvent.click(grid().getByRole("button", { name: "点赞" }));
    fireEvent.click(grid().getByRole("button", { name: "点赞" }));
    const recent = screen.getByRole("group", { name: "最近使用" });
    expect(within(recent).getAllByRole("button", { name: "点赞" })).toHaveLength(1);
  });

  it("不传 packs 时没有切换按钮（原有形态不变）", () => {
    render(<EmojiPicker aria-label="选择表情" onSelect={() => {}} />);
    expect(screen.queryByRole("group", { name: "表情包" })).toBeNull();
  });
});
