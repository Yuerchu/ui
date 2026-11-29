"use client";

import { parseDate } from "@internationalized/date";
import { DayGrid } from "./day-grid";

/** 固定的示例数据：一个简单的伪随机数，工作日多、周末少（每次渲染都一样，服务端和浏览器一致） */
function sampleCommits(end: string, days: number) {
  const last = parseDate(end);
  const data: Record<string, number> = {};
  let seed = 7;
  for (let i = 0; i < days; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const date = last.subtract({ days: i });
    const weekday = date.toDate("UTC").getUTCDay();
    const base = weekday === 0 || weekday === 6 ? 0.25 : 1;
    const n = Math.floor((seed / 233280) * 9 * base);
    if (n > 1) data[date.toString()] = n - 1;
  }
  return data;
}

/**
 * 展示最近半年的代码提交分布，悬停或聚焦任意日期格子时底部同步显示当天详情。
 */
export function Commits() {
  return <DayGrid aria-label="最近半年的提交" data={sampleCommits("2026-11-07", 182)} end="2026-11-07" formatCount={(n) => `${n} 次提交`} />;
}

/**
 * 全年光伏站点巡检记录，按自定义阈值 `[1, 3, 6, 10]` 划分为四个活跃档位。
 */
export function Year() {
  return <DayGrid aria-label="2026 年光伏站点巡检记录" data={sampleCommits("2026-11-07", 365)} end="2026-11-07" weeks={53} thresholds={[1, 3, 6, 10]} />;
}
