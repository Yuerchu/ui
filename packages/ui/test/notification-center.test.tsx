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

  it("自定义分类、无已读模式、按组分组、行内操作、可选时间与受控打开", () => {
    const onAction = vi.fn();
    const onOpenChange = vi.fn();
    const inboxItems = [
      {
        id: "a1",
        title: "执行只读快照",
        actions: [
          { id: "deny", label: "拒绝", variant: "ghost" as const },
          { id: "allow", label: "允许", variant: "primary" as const },
        ],
      },
      {
        id: "q1",
        title: "是否更新备用证书？",
        time: new Date(NOW.getTime() - 10 * 60_000),
      },
    ];
    const view = (
      <NotificationCenter
        heading="待处理事项"
        items={inboxItems}
        readable={false}
        isOpen={false}
        onOpenChange={onOpenChange}
        tabs={[
          { id: "all", label: "全部", filter: () => true },
          { id: "approval", label: "审批", filter: (i) => i.id.startsWith("a") },
        ]}
        groupBy={(i) => ({ id: i.id.startsWith("a") ? "g1" : "g2", label: i.id.startsWith("a") ? "会话 A" : "会话 B" })}
        onAction={onAction}
        now={NOW}
      />
    );
    const { rerender } = render(view);

    // 无已读模式：铃铛显示总数，受控关闭时不显示弹层
    expect(screen.getByRole("button", { name: "通知，2 条" })).toBeTruthy();
    expect(screen.queryByRole("dialog")).toBeNull();

    // 受控打开
    rerender(
      <NotificationCenter
        heading="待处理事项"
        items={inboxItems}
        readable={false}
        isOpen
        onOpenChange={onOpenChange}
        tabs={[
          { id: "all", label: "全部", filter: () => true },
          { id: "approval", label: "审批", filter: (i) => i.id.startsWith("a") },
        ]}
        groupBy={(i) => ({ id: i.id.startsWith("a") ? "g1" : "g2", label: i.id.startsWith("a") ? "会话 A" : "会话 B" })}
        onAction={onAction}
        now={NOW}
      />,
    );
    const dialog = screen.getByRole("dialog", { name: "待处理事项" });
    expect(within(dialog).queryByRole("button", { name: "全部标为已读" })).toBeNull();
    expect(dialog.querySelector("[data-unread]")).toBeNull();
    // 没传 time 的条目不渲染 <time>
    expect(dialog.querySelectorAll("time")).toHaveLength(1);
    // 分组标题存在
    expect(within(dialog).getByText("会话 A")).toBeTruthy();
    expect(within(dialog).getByText("会话 B")).toBeTruthy();
    // 切换到“审批”分类后只剩 1 条数据行
    fireEvent.click(within(dialog).getByRole("radio", { name: "审批 1" }));
    expect(dialog.querySelectorAll("[role=row][data-key]")).toHaveLength(1);
    // 行内操作按钮键盘聚焦并触发 onAction
    const allowBtn = within(dialog).getByRole("button", { name: "允许" });
    act(() => allowBtn.focus());
    fireEvent.keyDown(allowBtn, { key: "Enter" });
    fireEvent.keyUp(allowBtn, { key: "Enter" });
    expect(onAction).toHaveBeenCalledWith("a1", "allow");
  });
});
