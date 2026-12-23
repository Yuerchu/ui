/*
 * TextField：窄屏 mobile="sheet" 模式在 < 640px 切换为摘要触发按钮并弹出底部编辑面板。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import axe from "axe-core";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SettingsGroup, SettingsRow } from "../src/components/settings-list/settings-list";
import { TextField } from "../src/components/text-field/text-field";

afterEach(cleanup);

function mockNarrow(narrow: boolean) {
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    matches: narrow && query === "(max-width: 639px)",
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  return () => {
    window.matchMedia = original;
  };
}

describe("TextField mobile=\"sheet\"", () => {
  it("默认 mobile=input，宽屏下 mobile=sheet 仍渲染普通输入框", () => {
    const restore = mockNarrow(false);
    try {
      const { container, rerender } = render(<TextField label="开票人" defaultValue="沈知行" />);
      expect(container.querySelector(".ui-text-field")?.getAttribute("data-mobile")).toBe("input");
      expect(screen.getByRole("textbox", { name: "开票人" })).toBeTruthy();

      rerender(<TextField label="开票人" defaultValue="沈知行" mobile="sheet" />);
      expect(container.querySelector(".ui-text-field")?.getAttribute("data-mobile")).toBe("sheet");
      expect(screen.getByRole("textbox", { name: "开票人" })).toBeTruthy();
    } finally {
      restore();
    }
  });

  it("窄屏下点击触发器弹出底部编辑面板，确定提交、取消丢弃，并通过 axe 扫描", async () => {
    const restore = mockNarrow(true);
    try {
      const onChange = vi.fn();
      const { baseElement, container } = render(
        <main>
          <form>
            <SettingsGroup heading="开票人信息">
              <SettingsRow label="默认开票人" description="自动填入的姓名">
                <TextField name="issuer" defaultValue="沈知行" mobile="sheet" onChange={onChange} />
              </SettingsRow>
            </SettingsGroup>
          </form>
        </main>,
      );

      let result: axe.AxeResults | undefined;
      await act(async () => {
        result = await axe.run(baseElement, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });
      });
      expect(result!.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);

      const trigger = screen.getByRole("button", { name: /沈知行.*默认开票人/ });
      fireEvent.click(trigger);

      const dialog = screen.getByRole("dialog", { name: "默认开票人" });
      const input = within(dialog).getByRole("textbox", { name: "默认开票人" });
      fireEvent.change(input, { target: { value: "陈明" } });
      fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(onChange).not.toHaveBeenCalled();
      expect(trigger.textContent).toContain("沈知行");

      fireEvent.click(trigger);
      const dialog2 = screen.getByRole("dialog", { name: "默认开票人" });
      const input2 = within(dialog2).getByRole("textbox", { name: "默认开票人" });
      fireEvent.change(input2, { target: { value: "陈明" } });
      fireEvent.click(within(dialog2).getByRole("button", { name: "确定" }));
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(onChange).toHaveBeenCalledWith("陈明");
      expect(trigger.textContent).toContain("陈明");
      expect(new FormData(container.querySelector("form")!).get("issuer")).toBe("陈明");
    } finally {
      restore();
    }
  });
});
