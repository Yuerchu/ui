"use client";

import type { CalendarDate } from "@internationalized/date";
import { parseDate, startOfWeek } from "@internationalized/date";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mergeProps, useDateFormatter, useFocus, useFocusRing, useHover, useKeyboard, useLocale } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { dayGridStrings } from "./day-grid.strings";
import "./day-grid.css";

/**
 * 按周排列的每日频次点阵图，用于呈现提交记录、巡检打卡或系统活跃度，并支持键盘逐日浏览与读屏播报。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface DayGridProps {
  /** 每日计数数据，支持 `{ "2026-11-07": 3 }` 映射或 `[{ date, count }]` 数组；未出现的日期默认按 `0` 处理。 */
  data: Record<string, number> | { date: string; count: number }[];
  /** 结束日期（如 `2026-11-07`）；建议由调用方固定传入以保证服务端与客户端一致。 */
  end: string;
  /**
   * 展示的周数。
   * @default 26
   */
  weeks?: number;
  /** 网格的无障碍名称，说明统计范围与指标内容，例如“最近半年的提交”。 */
  "aria-label": string;
  /** 自定义单日数量的文本格式，例如 `(n) => \`${n} 次提交\``；默认显示“3 次”或“3 times”。 */
  formatCount?: (count: number) => string;
  /** 自定义分档阈值（升序数组，如 `[1, 3, 6, 10]`），数量达到第 `i` 个阈值即归入第 `i + 1` 档；默认按非零值的四分位数划分。 */
  thresholds?: number[];
  /** 自定义根元素类名。 */
  className?: string;
}

interface Day {
  date: CalendarDate;
  key: string;
  count: number;
  level: number;
}

/** 默认分档：非零数量的四分位 */
function quartiles(values: number[]) {
  const sorted = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (!sorted.length) return [1, 2, 3, 4];
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  return [sorted[0]!, at(0.25), at(0.5), at(0.75)].map((v, i, all) => Math.max(v, (all[i - 1] ?? 0) + 1));
}

/**
 * 每日频次点阵组件，基于 `role="grid"` 实现单 `Tab` 停靠位与方向键逐日导航，并在悬停或聚焦时于底部展示当日详情。
 *
 * @promote data, end, weeks, formatCount
 */
export function DayGrid({ data, end, weeks = 26, "aria-label": ariaLabel, formatCount, thresholds, className }: DayGridProps) {
  const t = useStrings(dayGridStrings);
  const { locale } = useLocale();
  const full = useDateFormatter({ dateStyle: "full", timeZone: "UTC" });
  const short = useDateFormatter({ month: "short", day: "numeric", timeZone: "UTC" });
  const monthFormat = useDateFormatter({ month: "short", timeZone: "UTC" });
  const weekdayFormat = useDateFormatter({ weekday: "narrow", timeZone: "UTC" });
  const captionId = useId();
  const counts = useMemo(() => (Array.isArray(data) ? Object.fromEntries(data.map((d) => [d.date, d.count])) : data), [data]);
  const last = parseDate(end);
  const first = startOfWeek(last.subtract({ weeks: weeks - 1 }), locale);
  const levels = thresholds ?? quartiles(Object.values(counts));
  const count = formatCount ?? ((n: number) => t.count({ count: n }));
  const level = (n: number) => (n <= 0 ? 0 : levels.filter((v) => n >= v).length || 1);

  // columns[w][d]：第 w 周、一周里第 d 天（按语言的一周第一天）；超过最后一天的是 null
  const columns: (Day | null)[][] = [];
  const all: Day[] = [];
  for (let w = 0; w < weeks; w++) {
    const column: (Day | null)[] = [];
    for (let d = 0; d < 7; d++) {
      const date = first.add({ days: w * 7 + d });
      if (date.compare(last) > 0) {
        column.push(null);
        continue;
      }
      const key = date.toString();
      const day = { date, key, count: counts[key] ?? 0, level: level(counts[key] ?? 0) };
      column.push(day);
      all.push(day);
    }
    columns.push(column);
  }

  const [focused, setFocused] = useState(all.at(-1)?.key ?? "");
  const [shown, setShown] = useState<Day | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const toDate = (d: CalendarDate) => d.toDate("UTC");
  const label = (d: Day) => t.cell({ date: full.format(toDate(d.date)), count: count(d.count) });

  const move = (target: CalendarDate) => {
    const clamped = target.compare(first) < 0 ? first : target.compare(last) > 0 ? last : target;
    const key = clamped.toString();
    setFocused(key);
    gridRef.current?.querySelector<HTMLElement>(`[data-date="${key}"]`)?.focus();
  };
  const { keyboardProps } = useKeyboard({
    onKeyDown: (e) => {
      const current = parseDate(focused || end);
      const steps: Record<string, () => CalendarDate> = {
        ArrowRight: () => current.add({ weeks: 1 }),
        ArrowLeft: () => current.subtract({ weeks: 1 }),
        ArrowDown: () => current.add({ days: 1 }),
        ArrowUp: () => current.subtract({ days: 1 }),
        PageDown: () => current.add({ months: 1 }),
        PageUp: () => current.subtract({ months: 1 }),
        Home: () => first,
        End: () => last,
      };
      const step = steps[e.key];
      if (!step) return e.continuePropagation();
      e.preventDefault();
      move(step());
    },
  });

  // 月份标签：这一列的第一天和上一列不是同一个月时写；离上一个标签不到 3 列就不写（挤在一起读不清）
  let lastLabel = -3;
  const monthLabels = columns.map((column, w) => {
    const firstDay = column.find(Boolean);
    const prev = w > 0 ? columns[w - 1]!.find(Boolean) : undefined;
    // 最后两列不写：标签比格子宽，会把横向滚动撑出来
    if (!firstDay || (prev && prev.date.month === firstDay.date.month) || w - lastLabel < 3 || w > columns.length - 3) return null;
    lastLabel = w;
    return monthFormat.format(toDate(firstDay.date));
  });

  // 放不下横向滚动时，一开始停在最近的那一端
  const bodyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = bodyRef.current;
    // 只差几像素（取整误差）时不滚，免得把左边的星期标签滚出去
    if (el && el.scrollWidth - el.clientWidth > 8) el.scrollLeft = getComputedStyle(el).direction === "rtl" ? -el.scrollWidth : el.scrollWidth;
  }, [end, weeks]);

  return (
    <div className={className ? `ui-day-grid ${className}` : "ui-day-grid"}>
      <div ref={bodyRef} className="ui-day-grid__scroll">
      <div className="ui-day-grid__months" aria-hidden="true">
        <span className="ui-day-grid__corner" />
        {monthLabels.map((m, i) => (
          <span key={i} className="ui-day-grid__month">
            {m}
          </span>
        ))}
      </div>
      <div className="ui-day-grid__body">
        <div className="ui-day-grid__weekdays" aria-hidden="true">
          {Array.from({ length: 7 }, (_, d) => (
            <span key={d} className="ui-day-grid__weekday">
              {d % 2 === 1 ? weekdayFormat.format(toDate(first.add({ days: d }))) : ""}
            </span>
          ))}
        </div>
        <div ref={gridRef} role="grid" aria-label={ariaLabel} aria-describedby={captionId} className="ui-day-grid__grid" {...keyboardProps}>
          {Array.from({ length: 7 }, (_, d) => (
            <div key={d} role="row" className="ui-day-grid__row">
              {columns.map((column, w) => {
                const day = column[d];
                if (!day) return <div key={w} role="gridcell" className="ui-day-grid__cell" data-empty="" />;
                return (
                  <Cell
                    key={w}
                    day={day}
                    label={label(day)}
                    isFocused={day.key === focused}
                    onFocus={() => {
                      setFocused(day.key);
                      setShown(day);
                    }}
                    onShow={(on) => setShown((s) => (on ? day : s?.key === day.key ? null : s))}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
      </div>
      <div className="ui-day-grid__footer">
        <span id={captionId} className="ui-day-grid__caption">
          {shown ? t.caption({ date: short.format(toDate(shown.date)), count: count(shown.count) }) : t.total({ count: count(all.reduce((s, d) => s + d.count, 0)), weeks })}
        </span>
        <span className="ui-day-grid__legend" aria-hidden="true">
          {t.less}
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="ui-day-grid__cell" data-level={l} data-legend="">
              <span className="ui-day-grid__dot" />
            </span>
          ))}
          {t.more}
        </span>
      </div>
    </div>
  );
}


/** 一天。整个网格只有一格在 Tab 顺序里（roving tabindex）；焦点、悬停用 React Aria 的 hooks */
function Cell({ day, label, isFocused, onFocus, onShow }: { day: Day; label: string; isFocused: boolean; onFocus: () => void; onShow: (on: boolean) => void }) {
  const { focusProps } = useFocus({ onFocus, onBlur: () => onShow(false) });
  const { hoverProps } = useHover({ onHoverChange: onShow });
  const { focusProps: ringProps, isFocusVisible } = useFocusRing();
  return (
    <div
      {...mergeProps(focusProps, hoverProps, ringProps)}
      data-focus-visible={isFocusVisible || undefined}
      role="gridcell"
      tabIndex={isFocused ? 0 : -1}
      aria-label={label}
      data-date={day.key}
      data-level={day.level}
      className="ui-day-grid__cell"
    >
      <span className="ui-day-grid__dot" aria-hidden="true" />
    </div>
  );
}
