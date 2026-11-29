"use client";

import type { ReactNode, Ref } from "react";
import { Group } from "react-aria-components";
import { ButtonGroupContext } from "../button/button";
import "../button/button.css";
import "./button-group.css";

/**
 * 将几个关联操作按钮拼接为紧凑的按钮栏，例如对齐控制、翻页切换或画布缩放。
 * 互斥选项切换请使用 SegmentedControl；按钮较多且需方向键组内导航时请使用 React Aria 的 Toolbar。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface ButtonGroupProps {
  /** 组内的 Button 元素。默认统一采用 secondary 外观，拼接后仅两端保留外圆角。 */
  children: ReactNode;
  /** 读屏器播报的分组名称，用于说明这组按钮的用途，例如“对齐方式”。 */
  "aria-label"?: string;
  /** 使用页面中的已有文字作为分组名称时，传入对应元素的 id。 */
  "aria-labelledby"?: string;
  /**
   * 组内按钮的默认尺寸；若子按钮自行传入了 size，则以子按钮为准。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 禁用整组内的所有按钮。 */
  isDisabled?: boolean;
  /** 附加到根元素的自定义 CSS 类名。 */
  className?: string;
  /** 指向底层的 div 元素。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 基于 React Aria Group 实现，根元素带有 role="group" 语义。
 * 组内按钮通过 Tab 依次聚焦，悬停或聚焦时会自动提升层级以完整显示边框与焦点环。
 *
 * @promote aria-label, size, isDisabled
 */
export function ButtonGroup({ children, size = "md", isDisabled, className, ref, ...props }: ButtonGroupProps) {
  return (
    <Group {...props} ref={ref} isDisabled={isDisabled} className={className ? `ui-button-group ${className}` : "ui-button-group"} data-size={size}>
      <ButtonGroupContext.Provider value={{ variant: "secondary", size, isDisabled }}>{children}</ButtonGroupContext.Provider>
    </Group>
  );
}
