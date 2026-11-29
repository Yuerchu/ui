/*
 * TagField：选中的值显示成标签（不被当成下拉选项）、筛选、Backspace 删除最后一个、移除按钮、新建（Enter、逗号、粘贴、同名不重复）、播报。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TagField } from "../src/components/tag-field/tag-field";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

const OPTIONS = ["陈思", "顾远", "沈宁"].map((n) => ({ id: n, label: n }));
const tags = () => within(screen.getByRole("grid", { name: "已选的负责人" })).queryAllByRole("row").map((r) => r.textContent);
const input = () => screen.getByRole("combobox") as HTMLInputElement;
const type = (text: string) => fireEvent.change(input(), { target: { value: text } });

describe("TagField", () => {
  it("选中的值是一组标签；下拉里只有选项（标签不会混进去）", () => {
    render(<TagField label="负责人" options={OPTIONS} defaultValue={["陈思"]} />);
    expect(tags()).toEqual(["陈思"]);
    act(() => input().focus());
    type("");
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["陈思", "顾远", "沈宁"]);
  });

  it("输入时筛选，选中后加到标签里、清空输入并播报", () => {
    resetAnnouncements();
    const onChange = vi.fn();
    render(<TagField label="负责人" options={OPTIONS} onChange={onChange} />);
    act(() => input().focus());
    type("沈");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["沈宁"]);
    fireEvent.click(screen.getByRole("option", { name: "沈宁" }));
    expect(onChange).toHaveBeenLastCalledWith(["沈宁"]);
    expect(tags()).toEqual(["沈宁"]);
    expect(input().value).toBe("");
    expect(lastAnnouncement()).toBe("已添加 沈宁");
  });

  it("输入框为空时 Backspace 删除最后一个", () => {
    resetAnnouncements();
    render(<TagField label="负责人" options={OPTIONS} defaultValue={["陈思", "沈宁"]} />);
    fireEvent.keyDown(input(), { key: "Backspace" });
    expect(tags()).toEqual(["陈思"]);
    expect(lastAnnouncement()).toBe("已移除 沈宁");
    // 有文字时 Backspace 只删文字
    type("顾");
    fireEvent.keyDown(input(), { key: "Backspace" });
    expect(tags()).toEqual(["陈思"]);
  });

  it("标签的移除按钮", () => {
    render(<TagField label="负责人" options={OPTIONS} defaultValue={["陈思", "沈宁"]} />);
    const row = screen.getByRole("row", { name: "陈思" });
    fireEvent.click(within(row).getByRole("button"));
    expect(tags()).toEqual(["沈宁"]);
  });

  it("allowsCreate：逗号、顿号分隔（包括粘贴），Enter 新建；和选项同名时选中选项，不重复", () => {
    render(<TagField label="负责人" options={OPTIONS} allowsCreate />);
    type("设计，前端、");
    expect(tags()).toEqual(["设计", "前端"]);
    expect(input().value).toBe("");
    type("运维");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(tags()).toEqual(["设计", "前端", "运维"]);
    type("沈宁");
    fireEvent.keyDown(input(), { key: "Enter" });
    type("设计");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(tags()).toEqual(["设计", "前端", "运维", "沈宁"]);
  });

  it("不允许新建时，Enter 不会把文字变成标签", () => {
    render(<TagField label="负责人" options={OPTIONS} />);
    type("运维");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(screen.queryByRole("grid")).toBeNull();
  });

  it("只读：没有移除按钮，Backspace 不删", () => {
    render(<TagField label="负责人" options={OPTIONS} defaultValue={["陈思"]} isReadOnly />);
    expect(within(screen.getByRole("row", { name: "陈思" })).queryByRole("button")).toBeNull();
    fireEvent.keyDown(input(), { key: "Backspace" });
    expect(tags()).toEqual(["陈思"]);
  });
});

describe("TagField 最多几个、分组、异步", () => {
  const TEAM = [
    { id: "a", label: "陈思", group: "技术部" },
    { id: "b", label: "沈宁", group: "技术部" },
    { id: "c", label: "顾远", group: "人事部" },
  ];

  it("选满后其余选项不能选，说明写已选 N / M", () => {
    render(<TagField label="评审人" options={TEAM} maxCount={1} defaultValue={["a"]} />);
    expect(screen.getByText("已选 1 / 1")).toBeTruthy();
    const input = screen.getByRole("combobox", { name: "评审人" });
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getByRole("option", { name: "沈宁" }).getAttribute("aria-disabled")).toBe("true");
  });

  it("按分组显示，读屏读出分组名", () => {
    render(<TagField label="评审人" options={TEAM} />);
    const input = screen.getByRole("combobox", { name: "评审人" });
    act(() => input.focus());
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(screen.getAllByRole("group").map((g) => g.getAttribute("aria-labelledby") && document.getElementById(g.getAttribute("aria-labelledby")!)?.textContent)).toEqual(["技术部", "人事部"]);
  });

  it("传了 onInputChange 时不在本地筛选", () => {
    const onInputChange = vi.fn();
    render(<TagField label="抄送" options={[{ id: "x", label: "不匹配" }]} onInputChange={onInputChange} isLoading />);
    const input = screen.getByRole("combobox", { name: "抄送" });
    act(() => input.focus());
    fireEvent.change(input, { target: { value: "沈" } });
    expect(onInputChange).toHaveBeenCalledWith("沈");
    expect(screen.getByRole("option", { name: "不匹配" })).toBeTruthy();
    expect(screen.getByLabelText("正在加载选项")).toBeTruthy();
  });
});
