"use client";

import type { HTMLAttributes, ReactNode, Ref } from "react";
import { useEffect, useRef, useState } from "react";
import { mergeRefs } from "react-aria";
import "./app-bar.css";

/**
 * 应用顶栏容器，提供左、中、右三个语义插槽，适合放置侧栏开关、品牌或面包屑、全局搜索以及通知与用户菜单。
 * 默认吸顶固定，页面向下滚动后才浮现底部分隔线与轻微投影；官网导航与落地页头部请使用 `SiteHeader`。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface AppBarProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  /** 左侧插槽，常放侧栏切换按钮、品牌标识、面包屑或当前页面标题。 */
  start?: ReactNode;
  /** 中间插槽（可选），常放全局搜索入口或视图切换器。 */
  center?: ReactNode;
  /** 右侧插槽，常放快捷操作、`NotificationCenter` 或用户菜单。 */
  end?: ReactNode;
  /** 未使用 `start` / `center` / `end` 时可直接传入自定义顶栏内容。 */
  children?: ReactNode;
  /**
   * 是否吸顶固定在滚动容器顶部。
   * @default true
   */
  sticky?: boolean;
  /**
   * 滚动超过顶部后是否自动浮现底部分隔线与轻微投影，静止在顶部时保持干净无多余边界。
   * @default true
   */
  elevateOnScroll?: boolean;
  /**
   * 是否始终显示底部分隔线，不受滚动位置影响。
   * @default false
   */
  bordered?: boolean;
  /**
   * 嵌入卡片、预览框或局部窗格时开启；开启后不再叠加系统顶部与左右安全区边距。
   * @default false
   */
  embedded?: boolean;
  /** 附加到 `<header>` 根元素的类名。 */
  className?: string;
  /** 指向底层 `<header>` 元素。 */
  ref?: Ref<HTMLElement>;
}

const SCROLL_SHOW_AT = 4;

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
 * 应用级顶部导航栏，通过 `start`、`center`、`end` 组织顶栏布局，并按滚动状态切换底线分隔。
 *
 * @promote sticky, elevateOnScroll, bordered, embedded
 */
export function AppBar({
  start,
  center,
  end,
  children,
  sticky = true,
  elevateOnScroll = true,
  bordered = false,
  embedded = false,
  className,
  ref,
  ...props
}: AppBarProps) {
  const ownRef = useRef<HTMLElement>(null);
  const mergedRef = mergeRefs(ownRef, ref ?? null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!elevateOnScroll) {
      setScrolled(false);
      return;
    }
    const el = ownRef.current;
    if (!el) return;
    const scroller = findScrollParent(el);
    const readTop = () => (scroller === window ? window.scrollY : (scroller as HTMLElement).scrollTop);
    const onScroll = () => {
      const y = readTop();
      setScrolled((prev) => {
        if (!prev && y >= SCROLL_SHOW_AT) return true;
        if (prev && y <= 0) return false;
        return prev;
      });
    };
    onScroll();
    scroller.addEventListener("scroll", onScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", onScroll);
  }, [elevateOnScroll]);

  const hasSlots = start !== undefined || center !== undefined || end !== undefined;

  return (
    <header
      {...props}
      ref={mergedRef}
      className={className ? `ui-app-bar ${className}` : "ui-app-bar"}
      data-sticky={sticky || undefined}
      data-bordered={bordered || undefined}
      data-scrolled={scrolled || undefined}
      data-embedded={embedded || undefined}
      data-has-center={center !== undefined || undefined}
    >
      {hasSlots ? (
        <>
          <div className="ui-app-bar__start">{start}</div>
          {center !== undefined ? <div className="ui-app-bar__center">{center}</div> : null}
          <div className="ui-app-bar__end">{end}</div>
        </>
      ) : (
        children
      )}
    </header>
  );
}
