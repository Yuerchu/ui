"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import type { SpaceScale } from "../stack/stack";
import "./grid.css";

/**
 * 二维网格布局原语，支持固定列数、按最小列宽自动填充以及单列撑满排布，并将间距限制在 `--space-*` 规范档位。
 * 适用于卡片网格、统计指标栏、表单分栏及示例代码布局，替代内联 `style={{ display: "grid" }}`。
 *
 * @packageDocumentation
 * @category 布局
 * @status 实验中
 */

export type GridAlign = "start" | "center" | "end" | "stretch";

export type GridElement = "div" | "section" | "ul" | "ol" | "dl";

export interface GridProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 网格内的子元素。 */
  children?: ReactNode;
  /**
   * 固定列数（例如 `2`、`3`、`4`）；未传且未设置 `minColumnWidth` 时默认单列 `minmax(0, 1fr)`。
   */
  columns?: number;
  /**
   * 自动填充时的最小列宽（传入数字按 `px` 处理，或传入如 `"15rem"` 的长度值）；通过 `repeat(auto-fit, minmax(min(值, 100%), 1fr))` 自动适应容器宽度且不会在窄屏溢出。
   */
  minColumnWidth?: number | string;
  /**
   * 网格行与列的间距档位，严格对应 `--space-1` 至 `--space-16`。
   * @default 3
   */
  gap?: SpaceScale;
  /** 单元格在块轴方向的对齐方式（`align-items`）。 */
  align?: GridAlign;
  /** 单元格在行内轴方向的对齐方式（`justify-items`）。 */
  justifyItems?: GridAlign;
  /**
   * 渲染的 HTML 元素标签。
   * @default "div"
   */
  as?: GridElement;
  /** 附加到根元素的类名。 */
  className?: string;
  /** 指向底层元素。 */
  ref?: Ref<HTMLElement>;
}

/**
 * 网格布局组件，用类型安全的 `gap` 档位与自适应列宽规则快速搭建规整的多列或单列结构。
 *
 * @promote columns, minColumnWidth, gap, align
 */
export function Grid({
  children,
  columns,
  minColumnWidth,
  gap = 3,
  align,
  justifyItems,
  as: Tag = "div",
  className,
  style,
  ref,
  ...props
}: GridProps) {
  const vars: Record<string, string | number> = {};
  if (minColumnWidth !== undefined) {
    vars["--ui-grid-min"] = typeof minColumnWidth === "number" ? `${minColumnWidth}px` : minColumnWidth;
  } else if (columns !== undefined) {
    vars["--ui-grid-columns"] = columns;
  }
  const mergedStyle = Object.keys(vars).length ? ({ ...vars, ...style } as CSSProperties) : style;
  return (
    <Tag
      {...props}
      ref={ref as Ref<HTMLDivElement & HTMLUListElement & HTMLOListElement & HTMLDListElement>}
      className={className ? `ui-grid ${className}` : "ui-grid"}
      style={mergedStyle}
      data-mode={minColumnWidth !== undefined ? "auto" : columns !== undefined ? "fixed" : undefined}
      data-gap={gap}
      data-align={align}
      data-justify-items={justifyItems}
    >
      {children}
    </Tag>
  );
}
