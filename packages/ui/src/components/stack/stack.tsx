"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import "./stack.css";

/**
 * 沿纵向或横向排布一组相邻元素，并将间距档位限制在设计规范的 `--space-*` 序列内。
 * 适用于表单字段组、按钮栏、标题与正文堆叠以及示例代码中的弹性排布，替代内联 `style={{ display: "flex" }}`。
 *
 * @packageDocumentation
 * @category 布局
 * @status 实验中
 */

export type SpaceScale = 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 12 | 16;

export type StackDirection = "vertical" | "horizontal";

export type StackAlign = "start" | "center" | "end" | "stretch" | "baseline";

export type StackJustify = "start" | "center" | "end" | "between";

export type StackElement = "div" | "section" | "ul" | "ol" | "li" | "dl" | "nav" | "span";

export interface StackProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 内部排列的子元素。 */
  children?: ReactNode;
  /**
   * 排列方向：纵向堆叠（`vertical`）或横向排列（`horizontal`）。
   * @default "vertical"
   */
  direction?: StackDirection;
  /**
   * 子元素之间的间距档位，严格对应 `--space-1` 至 `--space-16` 十个规范 token。
   * @default 3
   */
  gap?: SpaceScale;
  /** 交叉轴对齐方式。 */
  align?: StackAlign;
  /** 主轴对齐与分布方式。 */
  justify?: StackJustify;
  /**
   * 是否允许子元素在空间不足时换行。
   * @default false
   */
  wrap?: boolean;
  /**
   * 渲染的 HTML 元素标签，列表布局可使用 `ul`、`ol` 或 `li`。
   * @default "div"
   */
  as?: StackElement;
  /** 附加到根元素的类名。 */
  className?: string;
  /** 指向底层元素。 */
  ref?: Ref<HTMLElement>;
}

/**
 * 一维弹性布局原语，用类型系统约束间距只能取 `--space-*` 规范档位。
 *
 * @promote direction, gap, align, justify, wrap
 */
export function Stack({
  children,
  direction = "vertical",
  gap = 3,
  align,
  justify,
  wrap = false,
  as: Tag = "div",
  className,
  ref,
  ...props
}: StackProps) {
  return (
    <Tag
      {...props}
      ref={ref as Ref<HTMLDivElement & HTMLUListElement & HTMLOListElement & HTMLLIElement & HTMLDListElement & HTMLSpanElement>}
      className={className ? `ui-stack ${className}` : "ui-stack"}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap || undefined}
    >
      {children}
    </Tag>
  );
}
