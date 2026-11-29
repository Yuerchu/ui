"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { ArrowUpIcon } from "../../lib/icons";
import { AnimatedNumber } from "../animated-number/animated-number";
import { useLoadingPhase } from "../reveal/reveal";
import { Skeleton } from "../skeleton/skeleton";
import { Sparkline } from "../sparkline/sparkline";
import { statStrings } from "./stat.strings";
import "./stat.css";

/**
 * 展示单个核心指标的当前数值，并可组合呈现环比变化量与近期走向趋势。
 * 若需逐日精确图表或固定配额占比，请分别改用 LineChart 与 Meter。
 *
 * @packageDocumentation
 * @category 数据
 * @status 实验中
 */

export interface StatProps {
  /** 指标名称，例如“本月干线履约额”。 */
  label: string;
  /** 当前指标值：传入数字时按 `valueFormat` 格式化，传入字符串时按原文展示（如“3 天 4 小时”）。 */
  value: number | string;
  /** 传递给 `Intl.NumberFormat` 的数值格式选项，例如 `{ style: "currency", currency: "CNY" }`。 */
  valueFormat?: Intl.NumberFormatOptions;
  /** 较上一周期的变化量；默认按百分比格式化（如 `0.124` 渲染为“+12.4%”），如需展示绝对差值请配合 `deltaFormat`。 */
  delta?: number;
  /** 变化量的数值格式选项，默认渲染为带正负号的百分比。 */
  deltaFormat?: Intl.NumberFormatOptions;
  /** 附在变化量之后的说明文本，例如“较上周”。 */
  deltaLabel?: string;
  /**
   * 决定变化方向的好坏语义与配色：`up` 表示上升为佳（如营收、单量），`down` 表示下降为佳（如错误率、耗时），`neutral` 表示不区分好坏的灰色提示。
   * @default "up"
   */
  positiveIs?: "up" | "down" | "neutral";
  /**
   * 数值变化时是否在右侧短暂浮出本次差值提示（如 `+18`、`−3`）。适合实时监控面板，定期刷新的报表无需开启。
   * @default false
   */
  showChange?: boolean;
  /** 按时间顺序排列的近期数值序列，用于在卡片底部绘制迷你趋势图。 */
  trend?: readonly (number | null)[];
  /** 指标底部的补充说明，例如统计口径或范围注释。 */
  description?: ReactNode;
  /** 是否处于加载状态；开启后数值显示占位骨架并隐藏变化量与趋势线，外层标记 `aria-busy`。 */
  isLoading?: boolean;
  /** 根元素上的类名。 */
  className?: string;
}

const DEFAULT_DELTA_FORMAT: Intl.NumberFormatOptions = { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" };

/**
 * 渲染以指标名称命名的分组容器，并通过箭头方向、正负号及仅供读屏听取的“变好”/“变差”文本传达变化语义。
 */
export function Stat({
  label,
  value,
  valueFormat,
  delta,
  deltaFormat = DEFAULT_DELTA_FORMAT,
  deltaLabel,
  positiveIs = "up",
  showChange = false,
  trend,
  description,
  isLoading = false,
  className,
}: StatProps) {
  const t = useStrings(statStrings);
  const labelId = useId();
  const { phase } = useLoadingPhase(isLoading);
  // 占位停够之前，即使数据已经到了也先不换（不闪一下）
  const loading = phase !== "content";
  const valueFormatter = useNumberFormatter(valueFormat);
  const deltaFormatter = useNumberFormatter({ signDisplay: "exceptZero", ...deltaFormat });
  const deltaFormatAll: Intl.NumberFormatOptions = { signDisplay: "exceptZero", ...deltaFormat };
  const direction = delta === undefined || delta === 0 ? "flat" : delta > 0 ? "up" : "down";
  const tone = positiveIs === "neutral" || direction === "flat" ? "neutral" : direction === positiveIs ? "good" : "bad";

  return (
    <div role="group" aria-labelledby={labelId} aria-busy={isLoading || undefined} className={className ? `ui-stat ${className}` : "ui-stat"}>
      <span id={labelId} className="ui-stat__label">
        {label}
      </span>
      {loading ? (
        // 等待阶段占住位置但看不见
        <span className="ui-stat__skeleton" data-waiting={phase === "waiting" || undefined}>
          <Skeleton shape="rect" width="6em" height={30} />
        </span>
      ) : (
        <span className="ui-stat__value">
          {typeof value !== "number" ? (
            value
          ) : canAnimate(valueFormat) ? (
            <AnimatedNumber value={value} format={valueFormat} showChange={showChange} positiveIs={positiveIs} />
          ) : (
            valueFormatter.format(value)
          )}
        </span>
      )}
      {delta !== undefined && !loading ? (
        <span className="ui-stat__delta" data-tone={tone} data-direction={direction}>
          {direction === "flat" ? null : <ArrowUpIcon className="ui-stat__arrow" />}
          <span className="ui-stat__delta-value">
            {canAnimate(deltaFormatAll) ? <AnimatedNumber value={delta} format={deltaFormatAll} /> : deltaFormatter.format(delta)}
          </span>
          {deltaLabel ? <span className="ui-stat__delta-label">{deltaLabel}</span> : null}
          {tone === "neutral" ? null : <VisuallyHidden>{tone === "good" ? t.better : t.worse}</VisuallyHidden>}
        </span>
      ) : null}
      {trend && !loading ? <Sparkline className="ui-stat__trend" aria-label={t.trend({ label: typeof label === "string" ? label : "" })} data={trend} valueFormat={valueFormat} height={28} /> : null}
      {description ? <span className="ui-stat__description">{description}</span> : null}
    </div>
  );
}

/** AnimatedNumber（NumberFlow）不支持科学计数法和工程计数法：这两种直接显示文字 */
function canAnimate(format?: Intl.NumberFormatOptions): format is Intl.NumberFormatOptions & { notation?: "standard" | "compact" } {
  return format?.notation !== "scientific" && format?.notation !== "engineering";
}
