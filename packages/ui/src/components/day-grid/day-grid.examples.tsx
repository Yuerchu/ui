"use client";

import { parseDate } from "@internationalized/date";
import { CountGrid, DayGrid } from "./day-grid";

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

const WEEKDAYS = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map((label, i) => ({
  id: String(i),
  label,
}));

const HOURS = Array.from({ length: 24 }, (_, h) => ({
  id: String(h),
  label: `${h} 时`,
  shortLabel: h % 3 === 0 ? String(h).padStart(2, "0") : "",
}));

function sampleWeekHours(rowId: string, colId: string) {
  const day = Number(rowId);
  const hour = Number(colId);
  if (day === 2 && hour === 14) return 12;
  const isWeekend = day >= 5;
  const peak = hour >= 9 && hour <= 18 ? 1 : hour >= 19 && hour <= 22 ? 0.5 : 0.1;
  const raw = ((day * 13 + hour * 7 + 5) % 11) * peak * (isWeekend ? 0.35 : 1);
  return Math.round(raw);
}

/**
 * 星期 × 小时活跃热力图：使用通用 `CountGrid` 展示 7 天 × 24 小时的接口调用分布，键盘逐格移动并读出“周三 14 时，12 次”。
 */
export function WeekByHour() {
  return <CountGrid aria-label="一周各时段接口调用分布" rows={WEEKDAYS} columns={HOURS} value={sampleWeekHours} />;
}
