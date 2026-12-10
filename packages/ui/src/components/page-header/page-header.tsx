"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { useEffect, useRef, useState } from "react";
import { mergeRefs } from "react-aria";
import { Heading } from "../heading/heading";
import { Text } from "../text/text";
import "./page-header.css";

/**
 * 组织页面或区块的头部区域，统一排版面包屑、主标题、说明文字、右侧操作区以及底部标签/筛选栏。
 * 容器变窄时通过容器查询将操作区自动折至标题下方；支持 `size="section"` 嵌入卡片或抽屉，并可选开启带滞回阈值的吸顶状态。
 *
 * @packageDocumentation
 * @category 布局
 * @status 实验中
 */

export type PageHeaderSize = "page" | "section";

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 页面或区块主标题内容。 */
  heading: ReactNode;
  /**
   * 标题语义层级；独立整页默认使用 `1`，嵌入卡片、抽屉或文档预览时按上下文层级下调。
   * @default 1
   */
  headingLevel?: 1 | 2 | 3 | 4;
  /**
   * 标题字号档位：`page` 对应 `--text-title-1`（整页标题），`section` 对应 `--text-title-2`（卡片、抽屉或分区标题）。
   * @default "page"
   */
  size?: PageHeaderSize;
  /** 显示在标题下方的补充说明。 */
  description?: ReactNode;
  /** 显示在标题上方的面包屑导航（通常传入 `Breadcrumbs`）。 */
  breadcrumbs?: ReactNode;
  /** 显示在标题右侧的操作区（例如“新建”按钮或菜单），窄容器下自动换行至标题下方。 */
  actions?: ReactNode;
  /** 头部底部的扩展插槽，适合放置 `Tabs`、`FilterBar` 或子导航。 */
  footer?: ReactNode;
  /**
   * 是否在页头底部绘制分隔细线。
   * @default false
   */
  bordered?: boolean;
  /**
   * 是否吸顶固定并在滚过阈值后切换紧凑态（使用 16px / 4px 滞回阈值避免临界抖动）。
   * @default false
   */
  sticky?: boolean;
  /** 附加到 `<header>` 根元素的类名。 */
  className?: string;
  /** 指向底层 `<header>` 元素。 */
  ref?: Ref<HTMLElement>;
}

const CONDENSE_AT = 16;
const EXPAND_AT = 4;

/** 找到最近的纵向滚动容器；没有则返回 window。 */
function findScrollParent(el: HTMLElement): HTMLElement | Window {
  let node = el.parentElement;
  while (node) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
      return node;
    }
    node = node.parentElement;
  }
  return window;
}

/**
 * 页面头部组件，将面包屑、标题说明、右侧操作与底部标签栏整合为一致的语义 `<header>` 结构。
 *
 * @promote size, headingLevel, bordered, sticky
 */
export function PageHeader({
  heading,
  headingLevel = 1,
  size = "page",
  description,
  breadcrumbs,
  actions,
  footer,
  bordered = false,
  sticky = false,
  className,
  ref,
  ...props
}: PageHeaderProps) {
  const ownRef = useRef<HTMLElement>(null);
  const mergedRef = mergeRefs(ownRef, ref ?? null);
  const [condensed, setCondensed] = useState(false);

  useEffect(() => {
    if (!sticky) {
      setCondensed(false);
      return;
    }
    const el = ownRef.current;
    if (!el) return;
    const scroller = findScrollParent(el);
    const readTop = () => (scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop);
    const onScroll = () => {
      const y = readTop();
      setCondensed((prev) => {
        if (!prev && y >= CONDENSE_AT) return true;
        if (prev && y <= EXPAND_AT) return false;
        return prev;
      });
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [sticky]);

  return (
    <header
      {...props}
      ref={mergedRef}
      className={className ? `ui-page-header ${className}` : "ui-page-header"}
      data-size={size}
      data-bordered={bordered || undefined}
      data-sticky={sticky || undefined}
      data-condensed={condensed || undefined}
    >
      {breadcrumbs ? <div className="ui-page-header__breadcrumbs">{breadcrumbs}</div> : null}
      <div className="ui-page-header__row">
        <div className="ui-page-header__titles">
          <Heading level={headingLevel} size={size === "section" ? "title-2" : "title-1"} className="ui-page-header__heading">
            {heading}
          </Heading>
          {description ? (
            <Text tone="secondary" size="small" className="ui-page-header__description">
              {description}
            </Text>
          ) : null}
        </div>
        {actions ? <div className="ui-page-header__actions">{actions}</div> : null}
      </div>
      {footer ? <div className="ui-page-header__footer">{footer}</div> : null}
    </header>
  );
}
