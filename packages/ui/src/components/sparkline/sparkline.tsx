"use client";

import { area, line } from "d3-shape";
import { useNumberFormatter } from "react-aria";
import { useLoadingPhase } from "../reveal/reveal";
import { Skeleton } from "../skeleton/skeleton";
import { useStrings } from "../../lib/i18n";
import { sparklineStrings } from "./sparkline.strings";
import "./sparkline.css";

/**
 * 在行内文字、表格单元格或统计卡片中嵌入迷你趋势图，用于快速浏览数据走向而无需展示坐标轴。
 * 需要对比多组系列或读取精确数值时，请改用 LineChart。
 *
 * @packageDocumentation
 * @category 数据
 * @status 实验中
 */

export interface SparklineProps {
  /** 按时间顺序排列的数值序列，传入 `null` 表示该时间点数据缺失并使折线断开。 */
  data: readonly (number | null)[];
  /** 趋势图的读屏名称（如“近 24 日华东干线日均发车量”），会与起止及极值摘要拼接播报；设置 `aria-hidden` 时可省略。 */
  "aria-label"?: string;
  /** 当周边文字已完整表达趋势时传入 `true`，使屏幕阅读器跳过此图形。 */
  "aria-hidden"?: boolean;
  /**
   * 展示形式：`line` 仅绘制折线，`area` 在折线下方填充浅色面积。
   * @default "line"
   */
  variant?: "line" | "area";
  /**
   * 图形高度（单位为像素），宽度自动撑满所在容器。
   * @default 32
   */
  height?: number;
  /** 传递给 `Intl.NumberFormat` 的格式化选项，用于生成读屏播报的数字摘要。 */
  valueFormat?: Intl.NumberFormatOptions;
  /**
   * 是否处于加载中，开启后按统一的延迟规则显示等高占位骨架。
   * 占位对读屏隐藏，加载中状态应由外层区域的 `aria-busy` 负责说明。
   */
  isLoading?: boolean;
  /** 根元素上的类名，可通过外层设置 `--ui-sparkline-color` 覆盖线条颜色（默认 `--series-1`）。 */
  className?: string;
}

/** 线宽的一半：上下留出来，线不会被裁掉 */
const INSET = 1.5;

/**
 * 渲染随容器宽度自适应拉伸（保持线宽不变）且支持服务端渲染的 SVG 迷你趋势图。
 * 读屏会将其识别为图片并播报“指标名称，从首值到末值，最低值，最高值”。
 */
export function Sparkline({
  data,
  "aria-label": ariaLabel,
  "aria-hidden": ariaHidden,
  variant = "line",
  height = 32,
  valueFormat,
  isLoading = false,
  className,
}: SparklineProps) {
  const t = useStrings(sparklineStrings);
  const { phase } = useLoadingPhase(isLoading);
  const format = useNumberFormatter(valueFormat);
  const values = data.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  const lo = values.length ? Math.min(...values) : 0;
  const hi = values.length ? Math.max(...values) : 0;
  const span = hi - lo || 1;
  const n = Math.max(1, data.length - 1);
  // viewBox 宽 100，按容器拉伸；纵向按像素，上下各留半个线宽
  const x = (i: number) => (data.length === 1 ? 50 : (i / n) * 100);
  const y = (v: number) => INSET + (1 - (v - lo) / span) * (height - INSET * 2);
  const points = data.map((v, i) => [i, v] as const);
  const defined = ([, v]: readonly [number, number | null]) => typeof v === "number" && Number.isFinite(v);
  const linePath = line<(typeof points)[number]>()
    .defined(defined)
    .x(([i]) => x(i))
    .y(([, v]) => y(v!))(points);
  const areaPath = area<(typeof points)[number]>()
    .defined(defined)
    .x(([i]) => x(i))
    .y0(height)
    .y1(([, v]) => y(v!))(points);

  const summary =
    values.length === 0
      ? t.empty
      : t.summary({ first: format.format(values[0]!), last: format.format(values[values.length - 1]!), min: format.format(lo), max: format.format(hi) });
  const label = ariaLabel ? t.labelled({ label: ariaLabel, summary }) : summary;

  if (phase !== "content") {
    return (
      <div className={className ? `ui-sparkline ${className}` : "ui-sparkline"} data-loading="" style={{ height }} aria-hidden="true">
        {/* 等待阶段只占位置 */}
        {phase === "placeholder" ? <Skeleton shape="rect" height={height} /> : null}
      </div>
    );
  }

  return (
    <svg
      className={className ? `ui-sparkline ${className}` : "ui-sparkline"}
      data-variant={variant}
      viewBox={`0 0 100 ${height}`}
      preserveAspectRatio="none"
      height={height}
      {...(ariaHidden ? { "aria-hidden": true } : { role: "img", "aria-label": label })}
    >
      {variant === "area" && areaPath ? <path className="ui-sparkline__area" d={areaPath} /> : null}
      {linePath ? <path className="ui-sparkline__line" d={linePath} vectorEffect="non-scaling-stroke" /> : null}
    </svg>
  );
}
