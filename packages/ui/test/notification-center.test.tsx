/*
 * NotificationCenter：铃铛名称带未读数；打开后的结构；只看未读；全部标为已读；打开一条；更多菜单；相对时间。
 */
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { NotificationItem } from "../src/components/notification-center/notification-center";
import { NotificationCenter } from "../src/components/notification-center/notification-center";

afterEach(cleanup);

const NOW = new Date(Date.UTC(2026, 9, 28, 9, 0));
const ITEMS: NotificationItem[] = [
  { id: "1", title: "调度员赵磊提到了你", time: new Date(NOW.getTime() - 5 * 60_000) },
  { id: "2", title: "构建失败", time: new Date(NOW.getTime() - 3 * 3600_000) },
  { id: "3", title: "邀请", time: new Date(NOW.getTime() - 2 * 86400_000), isRead: true },
];

const open = () => fireEvent.click(screen.getByRole("button", { name: /^通知/ }));

describe("NotificationCenter", () => {
  it("铃铛的名称带未读数；全部已读时只叫“通知”", () => {
    const { rerender } = render(<NotificationCenter items={ITEMS} now={NOW} />);
    expect(screen.getByRole("button", { name: "通知，2 条未读" })).toBeTruthy();
    rerender(<NotificationCenter items={ITEMS.map((i) => ({ ...i, isRead: true }))} now={NOW} />);
    expect(screen.getByRole("button", { name: "通知" })).toBeTruthy();
  });

  it("打开：对话框、每条读出未读状态和相对时间（跟着语言）；只看未读", () => {
    render(
      <I18nProvider locale="zh-CN">
        <NotificationCenter items={ITEMS} now={NOW} />
      </I18nProvider>,
    );
    open();
    const dialog = screen.getByRole("dialog", { name: "通知" });
    const rows = within(dialog).getAllByRole("row");
    expect(rows.map((r) => r.getAttribute("aria-label") ?? r.textContent)).toHaveLength(3);
    expect(within(dialog).getByRole("row", { name: /未读，调度员赵磊提到了你，5分钟前/ })).toBeTruthy();
    // 两天前：星期加时刻（"周四 15:00"），和"昨天 14:20"同一个写法
    expect(within(dialog).getByRole("row", { name: /^邀请，周[一二三四五六日] \d\d:\d\d/ })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("radio", { name: /未读/ }));
    expect(within(dialog).getAllByRole("row")).toHaveLength(2);
  });

  it("全部标为已读；打开一条", () => {
    const onMarkRead = vi.fn();
    const onOpen = vi.fn();
    render(<NotificationCenter items={ITEMS} now={NOW} onMarkRead={onMarkRead} onOpen={onOpen} />);
    open();
    fireEvent.click(screen.getByRole("button", { name: "全部标为已读" }));
    expect(onMarkRead).toHaveBeenCalledWith(["1", "2"]);
    const row = screen.getByRole("row", { name: /构建失败/ });
    act(() => row.focus());
    fireEvent.keyDown(row, { key: "Enter" });
    fireEvent.keyUp(row, { key: "Enter" });
    expect(onOpen).toHaveBeenCalledWith("2");
  });
});
