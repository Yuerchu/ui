/*
 * SaveBar：没改动时不出现；有改动时浮出；撤销调用 onDiscard；保存失败留在条上并 assertive 播报。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SaveBar } from "../src/components/save-bar/save-bar";
import { lastAnnouncement, resetAnnouncements } from "./announcer";

afterEach(() => {
  cleanup();
  resetAnnouncements();
});

const press = async (name: string) => {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
};

describe("SaveBar", () => {
  it("没改动时不出现", () => {
    render(<SaveBar isDirty={false} onSave={() => {}} onDiscard={() => {}} />);
    expect(screen.queryByRole("region", { name: "未保存的改动" })).toBeNull();
  });

  it("有改动时浮出，并播报", () => {
    render(<SaveBar isDirty onSave={() => {}} onDiscard={() => {}} />);
    const bar = screen.getByRole("region", { name: "未保存的改动" });
    expect(bar).toBeTruthy();
    expect(bar.textContent).toContain("有未保存的改动");
    expect(lastAnnouncement()).toBe("有未保存的改动");
  });

  it("撤销调用 onDiscard", async () => {
    const onDiscard = vi.fn();
    render(<SaveBar isDirty onSave={() => {}} onDiscard={onDiscard} />);
    await press("撤销");
    expect(onDiscard).toHaveBeenCalledTimes(1);
  });

  it("保存失败：留在条上，文字变成失败，assertive 播报", async () => {
    render(<SaveBar isDirty onSave={() => false} onDiscard={() => {}} />);
    await press("保存");
    expect(screen.getByRole("region", { name: "未保存的改动" }).textContent).toContain("保存失败，再试一次");
    expect(lastAnnouncement("assertive")).toBe("保存失败，再试一次");
  });

  it("保存成功：播报已保存", async () => {
    const onSave = vi.fn(() => Promise.resolve());
    render(<SaveBar isDirty onSave={onSave} onDiscard={() => {}} />);
    await press("保存");
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(lastAnnouncement()).toBe("已保存");
  });

  it("有改动时注册离开提醒，收起后卸掉", () => {
    const add = vi.spyOn(window, "addEventListener");
    const remove = vi.spyOn(window, "removeEventListener");
    const view = render(<SaveBar isDirty onSave={() => {}} onDiscard={() => {}} />);
    expect(add).toHaveBeenCalledWith("beforeunload", expect.any(Function));
    view.rerender(<SaveBar isDirty={false} onSave={() => {}} onDiscard={() => {}} />);
    expect(remove).toHaveBeenCalledWith("beforeunload", expect.any(Function));
    add.mockRestore();
    remove.mockRestore();
  });
});
