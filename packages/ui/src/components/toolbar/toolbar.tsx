"use client";

import type { ReactNode, Ref } from "react";
import { createContext, useContext } from "react";
import type { GroupProps as AriaGroupProps, ToolbarProps as AriaToolbarProps } from "react-aria-components";
import { Group as AriaGroup, Toolbar as AriaToolbar } from "react-aria-components";
import { ButtonGroupContext } from "../button/button";
import { Separator } from "../separator/separator";
import "./toolbar.css";

/**
 * 封装 React Aria `Toolbar`（`role="toolbar"`），把一组相关操作收成单个 Tab 停靠点，并使用方向键在按钮之间移动焦点。
 * 适用于富文本编辑器工具栏、画布浮层工具条与批量操作条；仅需将少量按钮拼在一起且保留逐个 Tab 聚焦时请使用 `ButtonGroup`。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export type ToolbarOrientation = "horizontal" | "vertical";

export type ToolbarVariant = "inline" | "floating";

export type ToolbarSize = "sm" | "md";

const ToolbarOrientationContext = createContext<ToolbarOrientation>("horizontal");

export interface ToolbarProps extends Omit<AriaToolbarProps, "className" | "children"> {
  /** 工具栏内的操作控件，可配合 `ToolbarGroup` 与 `ToolbarSeparator` 分组。 */
  children?: ReactNode;
  /**
   * 排列方向，同时决定方向键漫游轴向（`horizontal` 用左右方向键，`vertical` 用上下方向键）。
   * @default "horizontal"
   */
  orientation?: ToolbarOrientation;
  /**
   * 外观形态：`inline` 为平铺嵌入条（带细框与表面底色），`floating` 为带投影的悬浮工具条。
   * @default "inline"
   */
  variant?: ToolbarVariant;
  /**
   * 组内未显式指定 `size` 的 `Button` 默认尺寸。
   * @default "sm"
   */
  size?: ToolbarSize;
  /** 附加到根元素的类名。 */
  className?: string;
  /** 指向底层 `div[role="toolbar"]` 元素。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 基于 React Aria `Toolbar` 的工具栏容器，提供 `role="toolbar"` 语义与方向键漫游焦点管理。
 *
 * @promote aria-label, orientation, variant, size
 */
export function Toolbar({
  children,
  orientation = "horizontal",
  variant = "inline",
  size = "sm",
  className,
  ref,
  ...props
}: ToolbarProps) {
  return (
    <ToolbarOrientationContext.Provider value={orientation}>
      <ButtonGroupContext.Provider value={{ variant: "ghost", size }}>
        <AriaToolbar
          {...props}
          ref={ref}
          orientation={orientation}
          className={className ? `ui-toolbar ${className}` : "ui-toolbar"}
          data-orientation={orientation}
          data-variant={variant}
          data-size={size}
        >
          {children}
        </AriaToolbar>
      </ButtonGroupContext.Provider>
    </ToolbarOrientationContext.Provider>
  );
}

export interface ToolbarGroupProps extends Omit<AriaGroupProps, "className" | "children"> {
  /** 属于同一逻辑分组的操作控件。 */
  children?: ReactNode;
  /** 附加到分组容器的类名。 */
  className?: string;
  /** 指向底层 `div[role="group"]` 元素。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 工具栏内部的操作分组（`role="group"`），自动跟随外层 `Toolbar` 的排布方向。
 */
export function ToolbarGroup({ children, className, ref, ...props }: ToolbarGroupProps) {
  const orientation = useContext(ToolbarOrientationContext);
  return (
    <AriaGroup
      {...props}
      ref={ref}
      className={className ? `ui-toolbar__group ${className}` : "ui-toolbar__group"}
      data-orientation={orientation}
    >
      {children}
    </AriaGroup>
  );
}

export interface ToolbarSeparatorProps {
  /** 附加到分隔线的类名。 */
  className?: string;
}

/**
 * 工具栏分组分隔线，自动与外层 `Toolbar` 方向垂直（横向工具栏里画竖线，纵向工具栏里画横线）。
 */
export function ToolbarSeparator({ className }: ToolbarSeparatorProps) {
  const orientation = useContext(ToolbarOrientationContext);
  return (
    <Separator
      orientation={orientation === "horizontal" ? "vertical" : "horizontal"}
      className={className ? `ui-toolbar__separator ${className}` : "ui-toolbar__separator"}
    />
  );
}
