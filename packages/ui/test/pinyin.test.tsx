/*
 * 拼音筛选（lib/pinyin）：字典按需加载；全拼、首字母、混合、多音字；以及接进 ComboBox（useCompositionFilter）后的效果。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComboBox } from "../src/components/combo-box/combo-box";
import { ListBoxItem } from "../src/components/listbox/listbox";
import { loadPinyin, looksLikePinyin, pinyinMatches } from "../src/lib/pinyin";

afterEach(cleanup);

describe("pinyinMatches", () => {
  it("字典加载前一律不匹配（筛选退回到只按文字本身）", () => {
    // 这个测试要排在 loadPinyin 之前：模块级状态，加载一次后一直在
    expect(pinyinMatches("设置", "sz")).toBe(false);
  });

  it("全拼、首字母、混合、中间开始都能匹配；不区分大小写、忽略空格", async () => {
    await loadPinyin();
    for (const q of ["shezhi", "sz", "shez", "SZ", "she zhi"]) expect(pinyinMatches("设置", q)).toBe(true);
    expect(pinyinMatches("打开设置", "dkshez")).toBe(true);
    expect(pinyinMatches("打开设置", "sz")).toBe(true);
    expect(pinyinMatches("设置", "zt")).toBe(false);
  });

  it("多音字两种读音都认", async () => {
    await loadPinyin();
    expect(pinyinMatches("重新部署", "chongxin")).toBe(true);
    expect(pinyinMatches("重新部署", "zhongxin")).toBe(true);
    expect(pinyinMatches("长度", "cd")).toBe(true);
  });

  it("不是字母的输入、没有汉字的文字不按拼音比", async () => {
    await loadPinyin();
    expect(looksLikePinyin("设置")).toBe(false);
    expect(looksLikePinyin("  ")).toBe(false);
    expect(looksLikePinyin("sz")).toBe(true);
    expect(pinyinMatches("设置", "s1")).toBe(false);
    expect(pinyinMatches("Settings", "st")).toBe(false);
  });
});

describe("接进 ComboBox", () => {
  it("输入 gz 找到广州，输入 hzh 找到杭州；按文字本身也照常能找", async () => {
    render(
      <ComboBox label="城市">
        <ListBoxItem id="gz">广州</ListBoxItem>
        <ListBoxItem id="hz">杭州</ListBoxItem>
        <ListBoxItem id="bj">北京</ListBoxItem>
      </ComboBox>,
    );
    const input = screen.getByRole("combobox", { name: "城市" });
    act(() => input.focus());
    await act(async () => {
      fireEvent.input(input, { target: { value: "gz" } });
      fireEvent.change(input, { target: { value: "gz" } });
      await loadPinyin();
    });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["广州"]);
    fireEvent.change(input, { target: { value: "hzh" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["杭州"]);
    fireEvent.change(input, { target: { value: "北" } });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["北京"]);
  });
});
