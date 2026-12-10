"use client";

import type { CalendarDate } from "@internationalized/date";
import { parseDate, startOfWeek } from "@internationalized/date";
import type { ReactNode, Ref } from "react";
import { useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mergeProps, useDateFormatter, useFocus, useFocusRing, useHover, useKeyboard, useLocale } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { dayGridStrings } from "./day-grid.strings";
import "./day-grid.css";

/**
 * 频次点阵图组件，提供通用的任意行列计数网格 `CountGrid`（如星期 × 小时活跃热力图）与按周排列的每日预设 `DayGrid`，支持键盘逐格浏览与读屏播报。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface CountGridAxisItem {
  /** 行或列的唯一标识。 */
  id: string;
  /** 读屏与底部摘要使用的完整名称（如 `"周三"`、`"14 时"`）。 */
  label: string;
  /** 轴头展示文字；省略时直接显示 `label`，传入 `""` 表示该位置留空（如每隔若干小时标一个刻度）。 */
  shortLabel?: string;
}

export interface CountGridCellInfo {
  /** 所在行定义。 */
  row: CountGridAxisItem;
  /** 所在列定义。 */
  column: CountGridAxisItem;
  /** 行索引（从 0 起）。 */
  rowIndex: number;
  /** 列索引（从 0 起）。 */
  columnIndex: number;
  /** 当前格数值。 */
  count: number;
  /** 经过 `formatCount` 格式化后的数量文案。 */
  formattedCount: string;
}

export interface CountGridProps {
  /** 行列表（每行包含唯一标识与名称，如周一至周日）。 */
  rows: CountGridAxisItem[];
  /** 列列表（每列包含唯一标识与名称，如 0 时至 23 时）。 */
  columns: CountGridAxisItem[];
  /** 根据行与列标识返回该格的计数；返回 `null` 或 `undefined` 时渲染为空格且不可聚焦。 */
  value: (rowId: string, columnId: string) => number | null | undefined;
  /** 网格的无障碍名称，说明统计范围与指标内容，例如“近 30 天按星期与小时分布的调用频次”。 */
  "aria-label": string;
  /** 自定义单格数量的文本格式，例如 `(n) => \`${n} 次调用\``；默认显示“3 次”或“3 times”。 */
  formatCount?: (count: number) => string;
  /** 自定义单元格的无障碍名称；默认按“行名 列名，数量”拼接（如“周三 14 时，12 次”）。 */
  formatCellLabel?: (cell: CountGridCellInfo) => string;
  /** 自定义悬停或聚焦时的底部详情文案；默认同 `formatCellLabel`。 */
  formatCaption?: (cell: CountGridCellInfo) => string;
  /** 未悬停或聚焦任何格子时的底部汇总文案；默认显示全部非空格子的总计。 */
  summary?: ReactNode;
  /** 自定义分档阈值（升序数组，如 `[1, 3, 6, 10]`），数量达到第 `i` 个阈值即归入第 `i + 1` 档；默认按非零值的四分位数划分。 */
  thresholds?: number[];
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向根元素的 ref。 */
  ref?: Ref<HTMLDivElement>;
}

interface CountGridInternalProps extends CountGridProps {
  /** 初始聚焦坐标，默认首个非空格。 */
  defaultFocus?: [number, number];
  /** 横向可滚动时是否初始滚到最末端。 */
  scrollToEnd?: boolean;
  /** 用于重建滚动位置的依赖键。 */
  scrollKey?: string;
  /** 单元格自定义 `data-date` 属性生成器（供 `DayGrid` 保留日期标记）。 */
  getCellDate?: (rowIndex: number, columnIndex: number) => string | undefined;
  /** 自定义键盘导航（供 `DayGrid` 扩展按月跳动与首末日跳转）。 */
  onKeyNavigate?: (key: string, current: { row: number; col: number }, ctrlKey: boolean) => { row: number; col: number } | null;
}

interface GridCellData {
  key: string;
  rowIndex: number;
  columnIndex: number;
  row: CountGridAxisItem;
  column: CountGridAxisItem;
  count: number;
  level: number;
  dateAttr?: string;
}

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
  /** 指向根元素的 ref。 */
  ref?: Ref<HTMLDivElement>;
}

/** 默认分档：非零数量的四分位 */
function quartiles(values: number[]) {
  const sorted = values.filter((v) => v > 0).sort((a, b) => a - b);
  if (!sorted.length) return [1, 2, 3, 4];
  const at = (q: number) => sorted[Math.min(sorted.length - 1, Math.floor(q * sorted.length))]!;
  return [sorted[0]!, at(0.25), at(0.5), at(0.75)].map((v, i, all) => Math.max(v, (all[i - 1] ?? 0) + 1));
}

function cellKey(rowIndex: number, columnIndex: number) {
  return `${rowIndex}:${columnIndex}`;
}

function CountGridBase({
  rows,
  columns,
  value,
  "aria-label": ariaLabel,
  formatCount,
  formatCellLabel,
  formatCaption,
  summary,
  thresholds,
  className,
  ref,
  defaultFocus,
  scrollToEnd = false,
  scrollKey,
  getCellDate,
  onKeyNavigate,
}: CountGridInternalProps) {
  const t = useStrings(dayGridStrings);
  const captionId = useId();
  const countFmt = formatCount ?? ((n: number) => t.count({ count: n }));

  const { matrix, all, total } = useMemo(() => {
    const raw: (number | null)[][] = [];
    const nonZero: number[] = [];
    let sum = 0;
    for (let r = 0; r < rows.length; r++) {
      const rowValues: (number | null)[] = [];
      for (let c = 0; c < columns.length; c++) {
        const v = value(rows[r]!.id, columns[c]!.id);
        if (v === null || v === undefined) {
          rowValues.push(null);
        } else {
          rowValues.push(v);
          sum += v;
          if (v > 0) nonZero.push(v);
        }
      }
      raw.push(rowValues);
    }
    const levels = thresholds ?? quartiles(nonZero);
    const toLevel = (n: number) => (n <= 0 ? 0 : levels.filter((v) => n >= v).length || 1);
    const built: (GridCellData | null)[][] = [];
    const flat: GridCellData[] = [];
    for (let r = 0; r < rows.length; r++) {
      const builtRow: (GridCellData | null)[] = [];
      for (let c = 0; c < columns.length; c++) {
        const v = raw[r]![c];
        if (v === null || v === undefined) {
          builtRow.push(null);
          continue;
        }
        const cell: GridCellData = {
          key: cellKey(r, c),
          rowIndex: r,
          columnIndex: c,
          row: rows[r]!,
          column: columns[c]!,
          count: v,
          level: toLevel(v),
          dateAttr: getCellDate?.(r, c),
        };
        builtRow.push(cell);
        flat.push(cell);
      }
      built.push(builtRow);
    }
    return { matrix: built, all: flat, total: sum };
  }, [rows, columns, value, thresholds, getCellDate]);

  const initialKey = useMemo(() => {
    if (defaultFocus) {
      const [r, c] = defaultFocus;
      const cell = matrix[r]?.[c];
      if (cell) return cell.key;
    }
    return all[0]?.key ?? "";
  }, [defaultFocus, matrix, all]);

  const [focusedKey, setFocusedKey] = useState(initialKey);
  const [shown, setShown] = useState<GridCellData | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // 确保焦点键始终指向当前存在的非空格
  const activeKey = useMemo(() => {
    if (all.some((cell) => cell.key === focusedKey)) return focusedKey;
    return initialKey;
  }, [all, focusedKey, initialKey]);

  const infoOf = (cell: GridCellData): CountGridCellInfo => ({
    row: cell.row,
    column: cell.column,
    rowIndex: cell.rowIndex,
    columnIndex: cell.columnIndex,
    count: cell.count,
    formattedCount: countFmt(cell.count),
  });

  const cellLabel = (cell: GridCellData) => {
    const info = infoOf(cell);
    return formatCellLabel ? formatCellLabel(info) : t.matrixCell({ row: info.row.label, column: info.column.label, count: info.formattedCount });
  };

  const cellCaption = (cell: GridCellData) => {
    const info = infoOf(cell);
    if (formatCaption) return formatCaption(info);
    return cellLabel(cell);
  };

  const focusCoord = (row: number, col: number) => {
    const target = matrix[row]?.[col];
    if (!target) return;
    setFocusedKey(target.key);
    gridRef.current?.querySelector<HTMLElement>(`[data-cell="${target.key}"]`)?.focus();
  };

  const findNext = (startRow: number, startCol: number, dRow: number, dCol: number) => {
    let r = startRow + dRow;
    let c = startCol + dCol;
    while (r >= 0 && r < rows.length && c >= 0 && c < columns.length) {
      if (matrix[r]?.[c]) return { row: r, col: c };
      r += dRow;
      c += dCol;
    }
    return null;
  };

  const { keyboardProps } = useKeyboard({
    onKeyDown: (e) => {
      const current = all.find((c) => c.key === activeKey);
      if (!current) return e.continuePropagation();
      let next: { row: number; col: number } | null = null;
      if (onKeyNavigate) {
        next = onKeyNavigate(e.key, { row: current.rowIndex, col: current.columnIndex }, e.ctrlKey || e.metaKey);
      } else {
        switch (e.key) {
          case "ArrowRight":
            next = findNext(current.rowIndex, current.columnIndex, 0, 1);
            break;
          case "ArrowLeft":
            next = findNext(current.rowIndex, current.columnIndex, 0, -1);
            break;
          case "ArrowDown":
            next = findNext(current.rowIndex, current.columnIndex, 1, 0);
            break;
          case "ArrowUp":
            next = findNext(current.rowIndex, current.columnIndex, -1, 0);
            break;
          case "Home":
            if (e.ctrlKey || e.metaKey) {
              const firstCell = all[0];
              if (firstCell) next = { row: firstCell.rowIndex, col: firstCell.columnIndex };
            } else {
              const firstInRow = matrix[current.rowIndex]?.find(Boolean);
              if (firstInRow) next = { row: firstInRow.rowIndex, col: firstInRow.columnIndex };
            }
            break;
          case "End":
            if (e.ctrlKey || e.metaKey) {
              const lastCell = all.at(-1);
              if (lastCell) next = { row: lastCell.rowIndex, col: lastCell.columnIndex };
            } else {
              const rowCells = matrix[current.rowIndex]?.filter((c): c is GridCellData => c !== null);
              const lastInRow = rowCells?.at(-1);
              if (lastInRow) next = { row: lastInRow.rowIndex, col: lastInRow.columnIndex };
            }
            break;
          default:
            return e.continuePropagation();
        }
      }
      if (!next) {
        if (["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp", "Home", "End", "PageUp", "PageDown"].includes(e.key)) {
          e.preventDefault();
          return;
        }
        return e.continuePropagation();
      }
      e.preventDefault();
      focusCoord(next.row, next.col);
    },
  });

  const bodyRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!scrollToEnd) return;
    const el = bodyRef.current;
    // 只差几像素（取整误差）时不滚，免得把左边的行标签滚出去
    if (el && el.scrollWidth - el.clientWidth > 8) {
      el.scrollLeft = getComputedStyle(el).direction === "rtl" ? -el.scrollWidth : el.scrollWidth;
    }
  }, [scrollToEnd, scrollKey, rows.length, columns.length]);

  const hasColumnLabels = columns.some((c) => (c.shortLabel ?? c.label) !== "");
  const hasRowLabels = rows.some((r) => (r.shortLabel ?? r.label) !== "");

  return (
    <div ref={ref} className={className ? `ui-day-grid ${className}` : "ui-day-grid"}>
      <div ref={bodyRef} className="ui-day-grid__scroll">
        <div className="ui-day-grid__table" data-has-rows={hasRowLabels || undefined}>
          {hasColumnLabels ? (
            <>
              {hasRowLabels ? <span className="ui-day-grid__corner" aria-hidden="true" /> : null}
              <div className="ui-day-grid__months" aria-hidden="true">
                {columns.map((col) => (
                  <span key={col.id} className="ui-day-grid__month">
                    {col.shortLabel ?? col.label}
                  </span>
                ))}
              </div>
            </>
          ) : null}
          {hasRowLabels ? (
            <div className="ui-day-grid__weekdays" aria-hidden="true">
              {rows.map((row) => (
                <span key={row.id} className="ui-day-grid__weekday">
                  {row.shortLabel ?? row.label}
                </span>
              ))}
            </div>
          ) : null}
          <div ref={gridRef} role="grid" aria-label={ariaLabel} aria-describedby={captionId} className="ui-day-grid__grid" {...keyboardProps}>
            {matrix.map((rowCells, r) => (
              <div key={rows[r]!.id} role="row" className="ui-day-grid__row">
                {rowCells.map((cell, c) => {
                  if (!cell) return <div key={columns[c]!.id} role="gridcell" className="ui-day-grid__cell" data-empty="" />;
                  return (
                    <Cell
                      key={columns[c]!.id}
                      cell={cell}
                      label={cellLabel(cell)}
                      isFocused={cell.key === activeKey}
                      onFocus={() => {
                        setFocusedKey(cell.key);
                        setShown(cell);
                      }}
                      onShow={(on) => setShown((s) => (on ? cell : s?.key === cell.key ? null : s))}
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
          {shown ? cellCaption(shown) : (summary ?? t.matrixTotal({ count: countFmt(total) }))}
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

/**
 * 通用任意行列计数网格（如 7 天 × 24 小时活跃热力图），沿用与 `DayGrid` 相同的色阶、尺寸编码与图例，支持单 `Tab` 停靠和二维方向键逐格浏览。
 */
export function CountGrid(props: CountGridProps) {
  return <CountGridBase {...props} />;
}

/**
 * 每日频次点阵组件（`CountGrid` 的按周日期预设），基于 `role="grid"` 实现单 `Tab` 停靠位与方向键逐日导航，并在悬停或聚焦时于底部展示当日详情。
 *
 * @promote data, end, weeks, formatCount
 */
export function DayGrid({ data, end, weeks = 26, "aria-label": ariaLabel, formatCount, thresholds, className, ref }: DayGridProps) {
  const t = useStrings(dayGridStrings);
  const { locale } = useLocale();
  const full = useDateFormatter({ dateStyle: "full", timeZone: "UTC" });
  const short = useDateFormatter({ month: "short", day: "numeric", timeZone: "UTC" });
  const monthFormat = useDateFormatter({ month: "short", timeZone: "UTC" });
  const weekdayFormat = useDateFormatter({ weekday: "narrow", timeZone: "UTC" });

  const counts = useMemo(() => (Array.isArray(data) ? Object.fromEntries(data.map((d) => [d.date, d.count])) : data), [data]);
  const last = parseDate(end);
  const first = startOfWeek(last.subtract({ weeks: weeks - 1 }), locale);
  const toDate = (d: CalendarDate) => d.toDate("UTC");

  // 构造 7 行（周一~周日，随语言）× weeks 列的矩阵和月份标签
  const { rows, columns, dates, lastCoord, total } = useMemo(() => {
    const dateMatrix: (CalendarDate | null)[][] = Array.from({ length: 7 }, () => []);
    let latest: [number, number] = [0, 0];
    let sum = 0;

    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const date = first.add({ days: w * 7 + d });
        if (date.compare(last) > 0) {
          dateMatrix[d]!.push(null);
        } else {
          dateMatrix[d]!.push(date);
          latest = [d, w];
          sum += counts[date.toString()] ?? 0;
        }
      }
    }

    let lastLabel = -3;
    const cols: CountGridAxisItem[] = [];
    for (let w = 0; w < weeks; w++) {
      let firstDay: CalendarDate | undefined;
      for (let d = 0; d < 7; d++) {
        if (dateMatrix[d]![w]) {
          firstDay = dateMatrix[d]![w]!;
          break;
        }
      }
      let prevDay: CalendarDate | undefined;
      if (w > 0) {
        for (let d = 0; d < 7; d++) {
          if (dateMatrix[d]![w - 1]) {
            prevDay = dateMatrix[d]![w - 1]!;
            break;
          }
        }
      }
      let shortLabel = "";
      if (firstDay && (!prevDay || prevDay.month !== firstDay.month) && w - lastLabel >= 3 && w <= weeks - 3) {
        lastLabel = w;
        shortLabel = monthFormat.format(toDate(firstDay));
      }
      cols.push({ id: String(w), label: shortLabel || String(w + 1), shortLabel });
    }

    const rowItems: CountGridAxisItem[] = Array.from({ length: 7 }, (_, d) => {
      const label = weekdayFormat.format(toDate(first.add({ days: d })));
      return { id: String(d), label, shortLabel: d % 2 === 1 ? label : "" };
    });

    return { rows: rowItems, columns: cols, dates: dateMatrix, lastCoord: latest, total: sum };
  }, [counts, first, last, monthFormat, weekdayFormat, weeks]);

  const countFmt = formatCount ?? ((n: number) => t.count({ count: n }));
  const getCellDate = (rowIndex: number, columnIndex: number) => dates[rowIndex]?.[columnIndex]?.toString();

  const onKeyNavigate = (key: string, current: { row: number; col: number }) => {
    const curDate = dates[current.row]?.[current.col];
    if (!curDate) return null;
    const steps: Record<string, () => CalendarDate> = {
      ArrowRight: () => curDate.add({ weeks: 1 }),
      ArrowLeft: () => curDate.subtract({ weeks: 1 }),
      ArrowDown: () => curDate.add({ days: 1 }),
      ArrowUp: () => curDate.subtract({ days: 1 }),
      PageDown: () => curDate.add({ months: 1 }),
      PageUp: () => curDate.subtract({ months: 1 }),
      Home: () => first,
      End: () => last,
    };
    const step = steps[key];
    if (!step) return null;
    const raw = step();
    const clamped = raw.compare(first) < 0 ? first : raw.compare(last) > 0 ? last : raw;
    const diffDays = Math.round((clamped.toDate("UTC").getTime() - first.toDate("UTC").getTime()) / 86_400_000);
    const col = Math.floor(diffDays / 7);
    const row = diffDays % 7;
    return { row, col };
  };

  return (
    <CountGridBase
      ref={ref}
      rows={rows}
      columns={columns}
      value={(rowId, colId) => {
        const date = dates[Number(rowId)]?.[Number(colId)];
        if (!date) return null;
        return counts[date.toString()] ?? 0;
      }}
      aria-label={ariaLabel}
      formatCount={formatCount}
      formatCellLabel={({ rowIndex, columnIndex, formattedCount }) => {
        const date = dates[rowIndex]![columnIndex]!;
        return t.cell({ date: full.format(toDate(date)), count: formattedCount });
      }}
      formatCaption={({ rowIndex, columnIndex, formattedCount }) => {
        const date = dates[rowIndex]![columnIndex]!;
        return t.caption({ date: short.format(toDate(date)), count: formattedCount });
      }}
      summary={t.total({ count: countFmt(total), weeks })}
      thresholds={thresholds}
      className={className}
      defaultFocus={lastCoord}
      scrollToEnd
      scrollKey={`${end}-${weeks}`}
      getCellDate={getCellDate}
      onKeyNavigate={onKeyNavigate}
    />
  );
}

/** 单格。整个网格只有一格在 Tab 顺序里（roving tabindex）；焦点、悬停用 React Aria 的 hooks */
function Cell({
  cell,
  label,
  isFocused,
  onFocus,
  onShow,
}: {
  cell: GridCellData;
  label: string;
  isFocused: boolean;
  onFocus: () => void;
  onShow: (on: boolean) => void;
}) {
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
      data-cell={cell.key}
      data-date={cell.dateAttr}
      data-level={cell.level}
      className="ui-day-grid__cell"
    >
      <span className="ui-day-grid__dot" aria-hidden="true" />
    </div>
  );
}
