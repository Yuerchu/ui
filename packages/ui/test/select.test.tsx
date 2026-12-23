/*
 * Select：触发器 + 弹层里的 ListBox + 隐藏的原生 select。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it } from "vitest";
import { ListBoxItem, ListBoxSection } from "../src/components/listbox/listbox";
import { Select } from "../src/components/select/select";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(cleanup);

const Zones = (props: { onChange?: (k: unknown) => void; name?: string }) => (
  <Select label="时区" placeholder="选择时区" name={props.name} onSelectionChange={props.onChange}>
    <ListBoxSection header="亚洲">
      <ListBoxItem id="shanghai">上海</ListBoxItem>
      <ListBoxItem id="tokyo">东京</ListBoxItem>
    </ListBoxSection>
    <ListBoxSection header="欧洲">
      <ListBoxItem id="london">伦敦</ListBoxItem>
    </ListBoxSection>
  </Select>
);

const trigger = () => screen.getByRole("button", { name: /时区/ });

describe("Select", () => {
  it("触发器带 aria-haspopup，显示占位文字", () => {
    render(<Zones />);
    expect(trigger().getAttribute("aria-haspopup")).toBe("listbox");
    expect(trigger().textContent).toContain("选择时区");
  });

  it("键盘打开、选择，弹层关闭后值显示在触发器上", () => {
    let value: unknown;
    render(<Zones onChange={(k) => (value = k)} />);
    // 打开后弹层外的内容（包括触发器）对读屏隐藏，所以先拿到触发器的引用
    const button = trigger();
    fireEvent.keyDown(button, { key: "ArrowDown" });
    fireEvent.keyUp(button, { key: "ArrowDown" });
    const listbox = screen.getByRole("listbox");
    fireEvent.click(within(listbox).getByRole("option", { name: "东京" }));
    expect(value).toBe("tokyo");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(button.textContent).toContain("东京");
  });

  it("分组读出分组名", () => {
    render(<Zones />);
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    expect(screen.getByRole("group", { name: "欧洲" })).toBeTruthy();
  });

  it("隐藏的原生 select 带上 name，表单提交能拿到值", () => {
    const { container } = render(
      <form>
        <Zones name="tz" />
      </form>,
    );
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    fireEvent.click(screen.getByRole("option", { name: "伦敦" }));
    const form = container.querySelector("form")!;
    expect(new FormData(form).get("tz")).toBe("london");
  });

  it("展开状态通过 axe 扫描", async () => {
    const { baseElement } = render(
      <main>
        <Zones />
      </main>,
    );
    fireEvent.keyDown(trigger(), { key: "ArrowDown" });
    let result: axe.AxeResults | undefined;
    await act(async () => {
      result = await axe.run(baseElement, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
    });
    expect(result!.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  });
});

describe("Select 清除", () => {
  afterEach(resetAnnouncements);
  const Clearable = (props: { onChange?: (k: unknown) => void }) => (
    <Select label="时区" placeholder="选择时区" isClearable defaultValue="tokyo" onChange={props.onChange}>
      <ListBoxItem id="shanghai">上海</ListBoxItem>
      <ListBoxItem id="tokyo">东京</ListBoxItem>
    </Select>
  );

  it("有值时显示清除按钮（不在 Tab 顺序里）；点了清空，焦点回到触发器，播报“已清除”", () => {
    let value: unknown = "tokyo";
    render(<Clearable onChange={(v) => (value = v)} />);
    const button = screen.getByRole("button", { name: "清除" });
    expect(button.getAttribute("tabindex")).toBe("-1");
    fireEvent.click(button);
    expect(value).toBeNull();
    expect(trigger().textContent).toContain("选择时区");
    expect(document.activeElement).toBe(trigger());
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
    expect(lastAnnouncement()).toBe("已清除");
  });

  it("键盘：触发器上按 Delete 清除", () => {
    let value: unknown = "tokyo";
    render(<Clearable onChange={(v) => (value = v)} />);
    act(() => trigger().focus());
    fireEvent.keyDown(trigger(), { key: "Delete" });
    expect(value).toBeNull();
  });

  it("没写 isClearable 时没有清除按钮", () => {
    render(<Zones />);
    expect(screen.queryByRole("button", { name: "清除" })).toBeNull();
  });
});

describe("Select 变体与移动端底部面板", () => {
  it("默认 variant 为 outline，显式传入 inline 时标记 data-variant=inline", () => {
    const { container, rerender } = render(<Zones />);
    expect(container.querySelector(".ui-select")?.getAttribute("data-variant")).toBe("outline");
    expect(container.querySelector(".ui-select")?.getAttribute("data-mobile")).toBe("popover");

    rerender(
      <Select label="采样率" variant="inline" mobile="sheet" defaultSelectedKey="48k">
        <ListBoxItem id="44k">44.1 kHz</ListBoxItem>
        <ListBoxItem id="48k">48 kHz</ListBoxItem>
      </Select>,
    );
    expect(container.querySelector(".ui-select")?.getAttribute("data-variant")).toBe("inline");
    expect(container.querySelector(".ui-select")?.getAttribute("data-mobile")).toBe("sheet");
  });

  it("mobile=sheet 在窄屏下以底部模态面板打开，支持选择与取消关闭", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query === "(max-width: 639px)",
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
    try {
      let selected: unknown;
      render(
        <Select label="下载速率" mobile="sheet" defaultSelectedKey="unlimited" onSelectionChange={(k) => (selected = k)}>
          <ListBoxItem id="unlimited">无限制</ListBoxItem>
          <ListBoxItem id="1m">1Mbps</ListBoxItem>
        </Select>,
      );
      const btn = screen.getByRole("button", { name: /下载速率/ });
      fireEvent.keyDown(btn, { key: "ArrowDown" });
      fireEvent.keyUp(btn, { key: "ArrowDown" });
      const sheetDialog = screen.getByRole("dialog", { name: "下载速率" });
      expect(sheetDialog).toBeTruthy();
      expect(within(sheetDialog).getByRole("button", { name: "取消" })).toBeTruthy();
      fireEvent.click(within(sheetDialog).getByRole("option", { name: "1Mbps" }));
      expect(selected).toBe("1m");
      expect(screen.queryByRole("dialog")).toBeNull();
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
