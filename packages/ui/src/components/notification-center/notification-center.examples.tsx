"use client";

import { useRef, useState } from "react";
import { Button } from "../button/button";
import type { NotificationItem, NotificationTab } from "./notification-center";
import { NotificationCenter, NotificationList } from "./notification-center";
import { Stack } from "../stack/stack";

const NOW = new Date(Date.UTC(2026, 9, 28, 9, 0));
const ago = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

const INITIAL: NotificationItem[] = [
  { id: "1", title: "调度员赵磊提到了你", description: "“请核对华东干线 3 号仓昨晚的发运异常单”", time: ago(4) },
  { id: "2", title: "华东光伏 2 号站逆变器离线", description: "3 号并网柜 · 通信中断超过 5 分钟", time: ago(48) },
  { id: "3", title: "王敏邀请你加入“能耗监控看板”", time: ago(60 * 5), isRead: true },
  { id: "4", title: "网关 TLS 证书将在 7 天后到期", description: "gateway.example.cn", time: ago(60 * 26) },
  { id: "5", title: "上周全国干线准点率周报已生成", time: ago(60 * 24 * 9), isRead: true },
];

/**
 * 顶栏铃铛入口会显示未读数量角标，并支持按“全部 / 未读”过滤、单条打开与全部标为已读。示例中固定 `now` 以保持相对时间展示稳定，点击“来一条新通知”可观察未读角标的滚动效果。
 */
export function Basic() {
  const [items, setItems] = useState(INITIAL);
  const [opened, setOpened] = useState("");
  const next = useRef(INITIAL.length);
  const markRead = (ids: string[]) => setItems((all) => all.map((i) => (ids.includes(i.id) ? { ...i, isRead: true } : i)));
  return (
    <Stack direction="horizontal" align="center">
      <NotificationCenter
        items={items}
        now={NOW}
        onOpen={(id) => {
          markRead([id]);
          setOpened(id);
        }}
        onMarkRead={markRead}
        onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))}
      />
      <Button
        size="sm"
        variant="secondary"
        onPress={() =>
          setItems((all) => [{ id: String(++next.current), title: "巡检任务已完成", description: "华东光伏 2 号站 · 全量校验通过", time: NOW }, ...all])
        }
      >
        来一条新通知
      </Button>
      <span aria-live="polite">{opened ? `打开了第 ${opened} 条` : ""}</span>
    </Stack>
  );
}

/**
 * 直接嵌入页面主体中的 `NotificationList`，无触发铃铛与弹层，“全部 / 未读”与“全部标为已读”位于列表上方。
 */
export function List() {
  const [items, setItems] = useState(INITIAL);
  const markRead = (ids: string[]) => setItems((all) => all.map((i) => (ids.includes(i.id) ? { ...i, isRead: true } : i)));
  return (
    <div style={{ width: "min(100%, 28rem)" }}>
      <NotificationList items={items} now={NOW} onOpen={(id) => markRead([id])} onMarkRead={markRead} onRemove={(id) => setItems((all) => all.filter((i) => i.id !== id))} />
    </div>
  );
}

interface InboxTask extends NotificationItem {
  kind: "approval" | "question";
  session: string;
}

const INBOX_INITIAL: InboxTask[] = [
  {
    id: "ap-1",
    kind: "approval",
    session: "会话 · 华东仓冷链巡检",
    title: "执行生产库只读快照",
    description: "预计耗时 12 秒，不锁表",
    actions: [
      { id: "deny", label: "拒绝", variant: "ghost" },
      { id: "allow", label: "允许", variant: "primary" },
    ],
  },
  {
    id: "ap-2",
    kind: "approval",
    session: "会话 · 华东仓冷链巡检",
    title: "重启温湿度采集代理",
    time: ago(3),
    actions: [
      { id: "deny", label: "拒绝", variant: "ghost" },
      { id: "allow", label: "允许", variant: "primary" },
    ],
  },
  {
    id: "q-1",
    kind: "question",
    session: "会话 · 网关证书轮换",
    title: "是否同步更新备用域名证书？",
    description: "backup-gateway.example.cn 将在 14 天后过期",
    actions: [
      { id: "skip", label: "暂不", variant: "ghost" },
      { id: "sync", label: "一起更新", variant: "primary" },
    ],
  },
];

const INBOX_TABS: NotificationTab[] = [
  { id: "all", label: "全部", filter: () => true },
  { id: "approval", label: "审批", filter: (item) => (item as InboxTask).kind === "approval" },
  { id: "question", label: "提问", filter: (item) => (item as InboxTask).kind === "question" },
];

/**
 * 无已读待办收件箱：关闭未读状态（`readable={false}`），通过 `tabs` 自定义分类、`groupBy` 按会话分组、条目内提供可键盘聚焦的“允许 / 拒绝”操作，并支持 `isOpen` 受控展开与省略 `time`。
 */
export function ActionableInbox() {
  const [items, setItems] = useState<InboxTask[]>(INBOX_INITIAL);
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState("");
  return (
    <Stack direction="horizontal" align="center" wrap>
      <NotificationCenter
        heading="待处理事项"
        items={items}
        tabs={INBOX_TABS}
        readable={false}
        isOpen={open}
        onOpenChange={setOpen}
        groupBy={(item) => {
          const task = item as InboxTask;
          return { id: task.session, label: task.session };
        }}
        onAction={(itemId, actionId) => {
          const hit = items.find((i) => i.id === itemId);
          setItems((all) => all.filter((i) => i.id !== itemId));
          setLog(hit ? `已对“${String(hit.title)}”执行 ${actionId}` : "");
        }}
        now={NOW}
      />
      <Button size="sm" variant="secondary" onPress={() => setOpen((v) => !v)}>
        {open ? "收起待办" : "外部打开待办"}
      </Button>
      <span aria-live="polite">{log}</span>
    </Stack>
  );
}
