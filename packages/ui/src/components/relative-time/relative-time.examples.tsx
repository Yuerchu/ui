"use client";

import { useEffect, useState } from "react";
import { Stack } from "../stack/stack";
import { RelativeTime } from "./relative-time";

// 北京时间 2026-11-07 15:00（写成 UTC：构建机器的时区不一定是东八区）
const NOW = new Date(Date.UTC(2026, 10, 7, 7, 0));
const at = (minutes: number) => new Date(NOW.getTime() - minutes * 60_000);

/**
 * 展示不同时间跨度下的自动分档格式，鼠标悬停可查看完整时间与时区（此处固定了基准时间）。
 */
export function Ranges() {
  const rows: [string, Date][] = [
    ["刚才", at(0.2)],
    ["几分钟前", at(3)],
    ["几小时前", at(5 * 60)],
    ["昨天", at(20 * 60)],
    ["本周", at(3 * 24 * 60)],
    ["今年", at(40 * 24 * 60)],
    ["去年", at(400 * 24 * 60)],
    ["将来", at(-90)],
  ];
  return (
    <Stack as="dl" gap={2} style={{ margin: 0 }}>
      {rows.map(([label, date]) => (
        <Stack key={label} direction="horizontal" gap={6}>
          <dt style={{ color: "var(--text-secondary)", minWidth: "3em" }}>{label}</dt>
          <dd style={{ margin: 0 }}>
            <RelativeTime date={date} now={NOW} timeZone="Asia/Shanghai" />
          </dd>
        </Stack>
      ))}
    </Stack>
  );
}

/**
 * 省略 `now` 时默认按实时系统时间计算并随时间推进自动刷新（在浏览器挂载后获取当前时刻以适配静态导出页面）。
 */
export function Live() {
  const [synced, setSynced] = useState<number | null>(null);
  useEffect(() => setSynced(Date.now() - 60_000), []);
  return <p style={{ margin: 0 }}>最近一次班次同步：{synced === null ? "…" : <RelativeTime date={synced} />}</p>;
}
