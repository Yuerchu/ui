/*
 * CommandPalette：⌘K 打开、输入筛选、回车执行后关闭、shortcut={false} 时不响应。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { CommandPalette } from "../src/components/command-palette/command-palette";
import { MenuItem } from "../src/components/menu/menu";

afterEach(cleanup);

const Palette = (props: { onAction?: (k: unknown) => void; shortcut?: string | false }) => (
  <CommandPalette onAction={props.onAction} shortcut={props.shortcut}>
    <MenuItem id="copy">复制当前页链接</MenuItem>
    <MenuItem id="theme">切换主题</MenuItem>
  </CommandPalette>
);

const pressShortcut = () => act(() => void fireEvent.keyDown(document, { key: "k", ctrlKey: true }));

describe("CommandPalette", () => {
  it("Ctrl+K 打开对话框，焦点在搜索框", () => {
    render(<Palette />);
    expect(screen.queryByRole("dialog")).toBeNull();
    pressShortcut();
    expect(screen.getByRole("dialog", { name: "命令面板" })).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole("searchbox"));
  });

  it("输入文字筛选结果", () => {
    render(<Palette />);
    pressShortcut();
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "主题" } });
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["切换主题"]);
  });

  it("回车执行当前项，面板关闭", () => {
    let action: unknown;
    render(<Palette onAction={(k) => (action = k)} />);
    pressShortcut();
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "复制" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyUp(input, { key: "Enter" });
    expect(action).toBe("copy");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("shortcut={false} 时快捷键不响应", () => {
    render(<Palette shortcut={false} />);
    pressShortcut();
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("输入法组字时不按拼音字母筛选", () => {
    render(<Palette />);
    pressShortcut();
    const input = screen.getByRole("searchbox");
    fireEvent.compositionStart(input);
    fireEvent.change(input, { target: { value: "zhuti" } });
    expect(screen.queryByText("没有找到结果")).toBeNull();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    fireEvent.change(input, { target: { value: "主题" } });
    fireEvent.compositionEnd(input);
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["切换主题"]);
  });
});

describe("CommandPalette 关键词和服务端搜索", () => {
  it("keywords 参与筛选：拼音、英文都能找到", () => {
    render(
      <CommandPalette defaultOpen shortcut={false}>
        <MenuItem id="settings" keywords={["shezhi", "settings"]}>
          设置
        </MenuItem>
        <MenuItem id="theme">切换主题</MenuItem>
      </CommandPalette>,
    );
    const input = screen.getByRole("searchbox");
    fireEvent.change(input, { target: { value: "shezhi" } });
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["设置"]);
    fireEvent.change(input, { target: { value: "SETT" } });
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["设置"]);
    // 关键词不显示、不读出
    expect(screen.getByRole("menuitem").textContent).toBe("设置");
  });

  it("写了 onInputChange 时不在本地筛选，结果原样显示", () => {
    const changes: string[] = [];
    render(
      <CommandPalette defaultOpen shortcut={false} inputValue="xyz" onInputChange={(v) => changes.push(v)}>
        <MenuItem id="a">workspace-web</MenuItem>
        <MenuItem id="b">文档站</MenuItem>
      </CommandPalette>,
    );
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "xyzw" } });
    expect(changes).toEqual(["xyzw"]);
  });

  it("isLoading：转圈；没有结果时显示“搜索中…”", () => {
    render(<CommandPalette defaultOpen shortcut={false} inputValue="workspace" onInputChange={() => {}} isLoading />);
    expect(screen.getByRole("progressbar", { name: "正在搜索" })).toBeTruthy();
    expect(screen.getByRole("dialog").textContent).toContain("搜索中…");
    expect(screen.getByRole("dialog").textContent).not.toContain("没有找到结果");
  });
});
