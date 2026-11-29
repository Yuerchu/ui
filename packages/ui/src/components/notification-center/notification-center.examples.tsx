"use client";

import { useRef, useState } from "react";
import { Button } from "../button/button";
import type { NotificationItem } from "./notification-center";
import { NotificationCenter, NotificationList } from "./notification-center";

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
    <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: 12 }}>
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
    </div>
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
