/*
 * ComboBox：按"包含"筛选、选中、没有匹配时显示提示、自定义值。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComboBox } from "../src/components/combo-box/combo-box";
import { ListBoxItem } from "../src/components/listbox/listbox";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

const Cities = (props: { onChange?: (k: unknown) => void; allowsCustomValue?: boolean }) => (
  <ComboBox label="城市" onSelectionChange={props.onChange} allowsCustomValue={props.allowsCustomValue}>
    <ListBoxItem id="gz">广州</ListBoxItem>
    <ListBoxItem id="hz">杭州</ListBoxItem>
    <ListBoxItem id="bj">北京</ListBoxItem>
  </ComboBox>
);

const type = (input: HTMLElement, value: string) => {
  act(() => input.focus());
  fireEvent.change(input, { target: { value } });
};

describe("ComboBox", () => {
  it("按包含筛选：输入“州”筛出广州、杭州", () => {
    render(<Cities />);
    type(screen.getByRole("combobox", { name: "城市" }), "州");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["广州", "杭州"]);
  });

  it("↓ + Enter 选中", () => {
    let key: unknown;
    render(<Cities onChange={(k) => (key = k)} />);
    const input = screen.getByRole("combobox");
    type(input, "北");
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    expect(key).toBe("bj");
    expect((input as HTMLInputElement).value).toBe("北京");
  });

  it("没有匹配时显示“没有匹配的选项”，列表不关闭", () => {
    render(<Cities />);
    type(screen.getByRole("combobox"), "拉萨");
    expect(screen.getByRole("listbox")).toBeTruthy();
    expect(screen.getByText("没有匹配的选项")).toBeTruthy();
  });

  it("allowsCustomValue：失焦后保留输入的值", () => {
    render(<Cities allowsCustomValue />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    type(input, "厦门");
    act(() => input.blur());
    expect(input.value).toBe("厦门");
  });

  it("输入法组字时按组字前的内容筛选（不按拼音字母），组字结束后按输入的文字筛选", () => {
    render(<Cities />);
    const input = screen.getByRole("combobox") as HTMLInputElement;
    act(() => input.focus());
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "zhou" } });
    expect(screen.queryByText("没有匹配的选项")).toBeNull();
    expect(screen.getAllByRole("option")).toHaveLength(3);
    fireEvent.change(input, { target: { value: "州" } });
    fireEvent.compositionEnd(input);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["广州", "杭州"]);
  });
});

describe("ComboBox 清除和加载", () => {
  afterEach(resetAnnouncements);

  it("有内容时显示清除按钮；点了清空输入和选中值，焦点回到输入框", () => {
    let key: unknown = "gz";
    render(
      <ComboBox label="城市" isClearable defaultSelectedKey="gz" onSelectionChange={(k) => (key = k)}>
        <ListBoxItem id="gz">广州</ListBoxItem>
        <ListBoxItem id="hz">杭州</ListBoxItem>
      </ComboBox>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    expect(input.value).toBe("广州");
    const button = screen.getByRole("button", { name: "清除" });
    expect(button.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(button);
    expect(input.value).toBe("");
    expect(key).toBeNull();
    expect(document.activeElement).toBe(input);
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    expect(lastAnnouncement()).toBe("已清除");
  });

  it("isLoading：显示加载图标；列表为空时显示“加载中…”而不是“没有匹配的选项”", () => {
    render(
      <ComboBox label="成员" isLoading items={[] as { id: string; name: string }[]} menuTrigger="focus">
        {(item) => <ListBoxItem>{item.name}</ListBoxItem>}
      </ComboBox>,
    );
    expect(screen.getByRole("progressbar", { name: "正在加载选项" })).toBeTruthy();
    const input = screen.getByRole("combobox");
    type(input, "张");
    const listbox = screen.getByRole("listbox");
    expect(listbox.textContent).toContain("加载中…");
    expect(listbox.textContent).not.toContain("没有匹配");
  });
});

describe("ComboBox 加载更多", () => {
  it("有 onLoadMore 时不在本地筛选；底部有加载中的转圈", () => {
    const items = [{ id: "苹果" }, { id: "香蕉" }];
    render(
      <ComboBox label="水果" items={items} inputValue="不匹配" onInputChange={() => {}} onLoadMore={() => {}} isLoadingMore>
        {(item) => <ListBoxItem>{item.id}</ListBoxItem>}
      </ComboBox>,
    );
    const input = screen.getByRole("combobox", { name: "水果" });
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowDown" });
    // 加载中的那一行也是一个选项（React Aria 让读屏知道还在加载），没有文字
    expect(screen.getAllByRole("option").map((o) => o.textContent).filter(Boolean)).toEqual(["苹果", "香蕉"]);
    expect(screen.getByLabelText("正在加载更多")).toBeTruthy();
  });
});
