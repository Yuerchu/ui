import { defineStrings } from "../../lib/i18n";

export const notificationCenterStrings = defineStrings(
  {
    title: "通知",
    bell: (v: { unread: number }) => (v.unread ? `通知，${v.unread} 条未读` : "通知"),
    bellTotal: (v: { count: number }) => (v.count ? `通知，${v.count} 条` : "通知"),
    markAllRead: "全部标为已读",
    show: "显示",
    all: "全部",
    unread: "未读",
    allList: "全部通知",
    unreadList: "未读通知",
    emptyUnread: "暂无未读通知",
    empty: "暂无通知",
    item: (v: { text: string; time?: string; isRead: boolean; readable: boolean }) => {
      const parts = [v.readable && !v.isRead ? "未读" : "", v.text, v.time ?? ""].filter(Boolean);
      return parts.join("，");
    },
    more: (v: { text: string }) => `${v.text} 的更多操作`,
    markRead: "标为已读",
    remove: "删除",
  },
  {
    title: "Notifications",
    bell: (v: { unread: number }) => (v.unread ? `Notifications, ${v.unread} unread` : "Notifications"),
    bellTotal: (v: { count: number }) => (v.count ? `Notifications, ${v.count}` : "Notifications"),
    markAllRead: "Mark all as read",
    show: "Show",
    all: "All",
    unread: "Unread",
    allList: "All notifications",
    unreadList: "Unread notifications",
    emptyUnread: "No unread notifications",
    empty: "No notifications yet",
    item: (v: { text: string; time?: string; isRead: boolean; readable: boolean }) => {
      const parts = [v.readable && !v.isRead ? "Unread" : "", v.text, v.time ?? ""].filter(Boolean);
      return parts.join(", ");
    },
    more: (v: { text: string }) => `More actions for ${v.text}`,
    markRead: "Mark as read",
    remove: "Delete",
  },
);
