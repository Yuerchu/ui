"use client";

import type { ReactNode } from "react";
import { VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { tabbarStrings } from "./tabbar.strings";
import "./tabbar.css";

/**
 * 用于移动端页面底部的全局导航栏，固定于视口底部并适配底部安全区，提供主页面入口、角标提示及可选的居中快捷操作。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface TabbarItem {
  /** 入口的唯一标识。 */
  id: string;
  /** 入口名称，例如“工作台”或“消息”。 */
  label: string;
  /** 跳转链接地址。 */
  href: string;
  /** 入口图标，仅作视觉装饰。 */
  icon: ReactNode;
  /** 角标提示；传入数字时显示计数（超过 99 显示为 `99+`），传入 `true` 时显示红点。 */
  badge?: number | boolean;
}

export interface TabbarProps {
  /** 导航入口列表，按展示顺序排列，通常包含 4 到 5 项。 */
  items: readonly TabbarItem[];
  /** 当前所在页面的 `id`。 */
  currentId?: string;
  /** 放置于导航栏正中的快捷操作控件，例如仅含图标的发布或扫码按钮。 */
  centerAction?: ReactNode;
  /**
   * 是否固定在视口底部；在文档示例或嵌入式预览中可设为 `false` 以随文档流排列。
   * @default true
   */
  isFixed?: boolean;
  /** 导航地标的无障碍名称。 @default "主导航"（英文界面 "Main"） */
  "aria-label"?: string;
  /** 根元素上的类名。 */
  className?: string;
}

/**
 * 移动端底部导航栏。组件渲染为 `<nav>` 地标，当前页面链接带有 `aria-current="page"`，数字或红点角标会同步转为供读屏播报的文字说明。
 */
export function Tabbar({ items, currentId, centerAction, isFixed = true, "aria-label": ariaLabel, className }: TabbarProps) {
  const t = useStrings(tabbarStrings);
  const middle = Math.ceil(items.length / 2);
  const link = (item: TabbarItem) => (
    <li key={item.id} className="ui-tabbar__item">
      <AriaLink href={item.href} className="ui-tabbar__link" aria-current={item.id === currentId ? "page" : undefined}>
        <span className="ui-tabbar__icon" aria-hidden="true">
          {item.icon}
          {item.badge ? (
            <span className="ui-tabbar__badge" data-dot={item.badge === true || undefined}>
              {typeof item.badge === "number" ? (item.badge > 99 ? "99+" : item.badge) : null}
            </span>
          ) : null}
        </span>
        <span className="ui-tabbar__label">{item.label}</span>
        {typeof item.badge === "number" && item.badge > 0 ? <VisuallyHidden elementType="span">{t.badge({ count: item.badge })}</VisuallyHidden> : null}
        {item.badge === true ? <VisuallyHidden elementType="span">{t.dot}</VisuallyHidden> : null}
      </AriaLink>
    </li>
  );
  return (
    <nav aria-label={ariaLabel ?? t.nav} className={className ? `ui-tabbar ${className}` : "ui-tabbar"} data-fixed={isFixed || undefined}>
      <ul className="ui-tabbar__list">
        {items.slice(0, middle).map(link)}
        {centerAction ? <li className="ui-tabbar__item ui-tabbar__center">{centerAction}</li> : null}
        {items.slice(middle).map(link)}
      </ul>
    </nav>
  );
}
