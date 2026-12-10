"use client";

import type { CSSProperties, HTMLAttributes, ReactNode, Ref } from "react";
import { createContext, useContext } from "react";
import { VisuallyHidden } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { Skeleton } from "../skeleton/skeleton";
import { descriptionListStrings } from "./description-list.strings";
import "./description-list.css";

/**
 * 展示“名称—值”结构的详情清单，基于原生 `<dl>`、`<dt>` 与 `<dd>` 构建。
 * 适用于订单详情、资源属性抽屉、账户资料和只读汇总；支持横排、竖排与多列网格，容器变窄时自动回落为竖排，并在加载态保持名称可见、仅将值替换为骨架占位。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export type DescriptionListLayout = "horizontal" | "vertical" | "grid";

export type DescriptionListVariant = "plain" | "bordered";

export type DescriptionListSize = "sm" | "md";

interface DescriptionListContextValue {
  isLoading: boolean;
  emptyText: ReactNode;
}

const DescriptionListContext = createContext<DescriptionListContextValue>({
  isLoading: false,
  emptyText: "—",
});

export interface DescriptionListProps extends Omit<HTMLAttributes<HTMLDListElement>, "title"> {
  /** 由一个或多个 `DescriptionItem` 组成的键值项。 */
  children?: ReactNode;
  /**
   * 排布方式：`horizontal` 为名称居左对齐、`vertical` 为名称居上、`grid` 为多列卡片网格；横排在窄容器下会自动折成竖排。
   * @default "horizontal"
   */
  layout?: DescriptionListLayout;
  /**
   * 网格模式下的列数（仅在 `layout="grid"` 时生效）；窄容器会自动回落为更少列数。
   * @default 2
   */
  columns?: 1 | 2 | 3;
  /**
   * 外观样式：`plain` 为行间细分隔线，`bordered` 带完整外框与表面底色。
   * @default "plain"
   */
  variant?: DescriptionListVariant;
  /**
   * 行高与内边距尺寸：`sm` 适合侧栏抽屉和紧凑卡片，`md` 适合常规详情页。
   * @default "md"
   */
  size?: DescriptionListSize;
  /** 横排模式下左侧名称列宽度（数字按 `px` 处理，或 CSS 长度字符串）；未传时默认 `120px`。 */
  labelWidth?: number | string;
  /**
   * 加载状态：保持所有字段名称可见，将每个字段的值替换为等高 `Skeleton` 占位，并在容器上标记 `aria-busy`。
   * @default false
   */
  isLoading?: boolean;
  /** 加载中面向屏幕阅读器的提示文案。 */
  loadingLabel?: string;
  /**
   * 字段值为空（`null`、`undefined`、`""` 或 `false`）时的统一占位内容；数值 `0` 会正常显示。
   * @default "—"
   */
  emptyText?: ReactNode;
  /** 附加到根元素 `<dl>` 上的类名。 */
  className?: string;
  /** 指向底层 `<dl>` 元素。 */
  ref?: Ref<HTMLDListElement>;
}

/**
 * 键值详情列表容器，统一管理排布模式、尺寸、加载态与空值占位。
 *
 * @promote layout, columns, variant, size, isLoading
 */
export function DescriptionList({
  children,
  layout = "horizontal",
  columns = 2,
  variant = "plain",
  size = "md",
  labelWidth,
  isLoading = false,
  loadingLabel,
  emptyText = "—",
  className,
  style,
  ref,
  ...props
}: DescriptionListProps) {
  const t = useStrings(descriptionListStrings);
  const labelWidthCss = labelWidth === undefined ? undefined : typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth;
  const mergedStyle = labelWidthCss ? ({ "--ui-description-label-width": labelWidthCss, ...style } as CSSProperties) : style;
  return (
    <DescriptionListContext.Provider value={{ isLoading, emptyText }}>
      <div className="ui-description-list-host">
        {isLoading ? <VisuallyHidden>{loadingLabel ?? t.loading}</VisuallyHidden> : null}
        <dl
          {...props}
          ref={ref}
          className={className ? `ui-description-list ${className}` : "ui-description-list"}
          style={mergedStyle}
          data-layout={layout}
          data-columns={layout === "grid" ? columns : undefined}
          data-variant={variant}
          data-size={size}
          aria-busy={isLoading || undefined}
        >
          {children}
        </dl>
      </div>
    </DescriptionListContext.Provider>
  );
}

export interface DescriptionItemProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** 字段名称，渲染在 `<dt>` 中。 */
  label: ReactNode;
  /** 字段名称下方的简短说明。 */
  description?: ReactNode;
  /** 字段值，可放任意节点（文字、Badge、CopyButton、Link、RelativeTime 等）；为空时显示容器统一的 `emptyText`。 */
  children?: ReactNode;
  /** 网格模式（`layout="grid"`）下占据的列数，适合地址或备注等长字段。 */
  span?: 1 | 2 | 3;
  /** 骨架屏加载时该字段值的占位宽度（默认 `"60%"`）。 */
  skeletonWidth?: number | string;
  /** 附加到该条目分组容器的类名。 */
  className?: string;
  /** 指向条目外层的 `<div>` 元素。 */
  ref?: Ref<HTMLDivElement>;
}

const isEmptyValue = (value: ReactNode) => value === null || value === undefined || value === false || value === "";

/**
 * 详情清单中的单个“名称—值”条目，使用合法的 `<div>` 分组包裹 `<dt>` 与 `<dd>`。
 */
export function DescriptionItem({
  label,
  description,
  children,
  span,
  skeletonWidth = "60%",
  className,
  ref,
  ...props
}: DescriptionItemProps) {
  const { isLoading, emptyText } = useContext(DescriptionListContext);
  const empty = !isLoading && isEmptyValue(children);
  return (
    <div
      {...props}
      ref={ref}
      className={className ? `ui-description-list__item ${className}` : "ui-description-list__item"}
      data-span={span}
    >
      <dt className="ui-description-list__term">
        <span className="ui-description-list__label">{label}</span>
        {description ? <span className="ui-description-list__description">{description}</span> : null}
      </dt>
      <dd className="ui-description-list__value" data-empty={empty || undefined}>
        {isLoading ? <Skeleton width={skeletonWidth} /> : empty ? emptyText : children}
      </dd>
    </div>
  );
}
