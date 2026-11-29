/*
 * SiteSearch：聚焦显示最近搜索和热门，输入显示联想；Enter 搜输入的文字，选一项搜那一项；清除搜索记录。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiteSearch } from "../src/components/site-search/site-search";

afterEach(cleanup);

function setup(props: Partial<Parameters<typeof SiteSearch>[0]> = {}) {
  const onSubmit = vi.fn();
  const onClearHistory = vi.fn();
  render(
    <SiteSearch
      onSubmit={onSubmit}
      onClearHistory={onClearHistory}
      history={["机械键盘", "降噪耳机"]}
      trending={["折叠屏", "扫地机器人", "空气炸锅", "露营灯"]}
      {...props}
    />,
  );
  const input = screen.getByRole("combobox", { name: "搜索" });
  return { input, onSubmit, onClearHistory };
}

const listbox = () => screen.getByRole("listbox");

describe("SiteSearch", () => {
  it("聚焦打开下拉：最近搜索和热门两组，最近搜索最后是清除搜索记录", () => {
    const { input } = setup();
    act(() => input.focus());
    expect(input.getAttribute("aria-expanded")).toBe("true");
    const recent = within(listbox()).getByRole("group", { name: "最近搜索" });
    expect(within(recent).getAllByRole("option").map((o) => o.textContent)).toEqual(["机械键盘", "降噪耳机", "清除搜索记录"]);
    const hot = within(listbox()).getByRole("group", { name: "热门搜索" });
    expect(within(hot).getAllByRole("option")).toHaveLength(4);
  });

  it("输入时只显示联想，和输入相同的部分加粗；选一项就搜，搜索词留在输入框", () => {
    const onChange = vi.fn();
    const { input, onSubmit } = setup({ value: "耳", onChange, suggestions: ["降噪耳机", "耳机支架"] });
    act(() => input.focus());
    expect(within(listbox()).queryByRole("group", { name: "最近搜索" })).toBeNull();
    const option = within(listbox()).getByRole("option", { name: "降噪耳机" });
    expect(option.querySelector("strong")!.textContent).toBe("耳");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith("降噪耳机");
    expect(onChange).toHaveBeenLastCalledWith("降噪耳机");
  });

  it("没有移到选项时 Enter 直接搜输入的文字；空白不搜；输入法组字的 Enter 不搜", () => {
    const { input, onSubmit } = setup();
    act(() => input.focus());
    fireEvent.change(input, { target: { value: "  " } });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: " 显示器 " } });
    fireEvent.keyDown(input, { key: "Enter", isComposing: true });
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.keyDown(input, { key: "Enter" });
    expect(onSubmit).toHaveBeenCalledWith("显示器");
  });

  it("选清除搜索记录调用 onClearHistory，不去搜", () => {
    const { input, onSubmit, onClearHistory } = setup();
    act(() => input.focus());
    fireEvent.click(within(listbox()).getByRole("option", { name: "清除搜索记录" }));
    expect(onClearHistory).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("热门第 2 项点击就搜", () => {
    const { input, onSubmit } = setup();
    act(() => input.focus());
    fireEvent.click(within(listbox()).getByRole("option", { name: /扫地机器人/ }));
    expect(onSubmit).toHaveBeenCalledWith("扫地机器人");
    expect((input as HTMLInputElement).value).toBe("扫地机器人");
  });
});
