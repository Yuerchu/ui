"use client";

import type { ReactNode, Ref } from "react";
import { useRef } from "react";
import { mergeRefs } from "react-aria";
import { Group } from "react-aria-components";
import { computeBorderRipple, RIPPLE_PUSH_PX, RIPPLE_STEP_DELAY, useGroupRipple } from "../../lib/group-ripple";
import { ButtonGroupContext } from "../button/button";
import "../button/button.css";
import "./button-group.css";

/**
 * 将几个关联操作按钮拼接为紧凑的按钮栏，例如对齐控制、翻页切换或画布缩放。
 * 点击组内按钮时会沿相邻边框向外触发弹性推开波纹再回弹；互斥选项切换请使用 SegmentedControl，需方向键组内导航时请使用 Toolbar。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export { computeBorderRipple, RIPPLE_PUSH_PX, RIPPLE_STEP_DELAY };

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
 * 组内按钮通过 Tab 依次聚焦，点击或按键盘触发时沿边框向外将相邻按钮短暂推开再以弹簧回弹。
 *
 * @promote aria-label, size, isDisabled
 */
export function ButtonGroup({ children, size = "md", isDisabled, className, ref, ...props }: ButtonGroupProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const rippleProps = useGroupRipple(groupRef, isDisabled);

  return (
    <Group
      {...props}
      {...rippleProps}
      ref={mergeRefs(groupRef, ref)}
      isDisabled={isDisabled}
      className={className ? `ui-button-group ${className}` : "ui-button-group"}
      data-size={size}
    >
      <ButtonGroupContext.Provider value={{ variant: "secondary", size, isDisabled }}>{children}</ButtonGroupContext.Provider>
    </Group>
  );
}
