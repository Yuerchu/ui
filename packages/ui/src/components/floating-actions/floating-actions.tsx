"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useFocusWithin } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { ArrowUpIcon } from "../../lib/icons";
import { isMotionReduced } from "../../lib/motion";
import { Button } from "../button/button";
import { floatingActionsStrings } from "./floating-actions.strings";
import "./floating-actions.css";

/**
 * 固定在页面右下角的悬浮操作按钮组，内置滚动后出现的“回到顶部”按钮，并支持添加自定义快捷操作。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

export interface FloatingActionsProps {
  /** 自定义操作按钮，显示在“回到顶部”按钮上方；传入纯图标按钮时需提供 `aria-label`。 */
  children?: ReactNode;
  /**
   * 是否显示“回到顶部”按钮。
   * @default true
   */
  showBackToTop?: boolean;
  /**
   * 页面向下滚动超过该像素阈值后显示“回到顶部”按钮。
   * @default 400
   */
  backToTopThreshold?: number;
  /** 点击“回到顶部”后将焦点移至该 ID 对应的元素（如页面标题），默认保留原焦点位置。 */
  topTargetId?: string;
  /**
   * 是否在向下滚动时自动收起，向上滚动时重新显示。
   * @default true
   */
  hideOnScroll?: boolean;
  /**
   * 是否固定定位在视口右下角；在文档预览或局部容器中可设为 false。
   * @default true
   */
  isFixed?: boolean;
  /** 附加到根元素的自定义类名。 */
  className?: string;
}

/** 往这个方向累计滚过这么多像素才算换方向 */
const SCROLL_SLOP = 8;

/**
 * 悬浮操作按钮组，键盘焦点位于组内时保持可见。
 * 点击“回到顶部”会返回页面顶端；传入 `topTargetId` 时会同步将焦点移至目标元素。
 */
export function FloatingActions({ children, showBackToTop = true, backToTopThreshold = 400, topTargetId, hideOnScroll = true, isFixed = true, className }: FloatingActionsProps) {
  const t = useStrings(floatingActionsStrings);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const focused = useRef(false);
  const { focusWithinProps } = useFocusWithin({
    onFocusWithinChange: (inside) => {
      focused.current = inside;
      if (inside) setHidden(false);
    },
  });
  useEffect(() => {
    // anchor：上一次换方向时的位置，慢慢滚也会累积到 SCROLL_SLOP
    let anchor = window.scrollY;
    let last = window.scrollY;
    let direction = 0;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > backToTopThreshold);
      const step = Math.sign(y - last);
      if (step && step !== direction) {
        direction = step;
        anchor = last;
      }
      last = y;
      if (!hideOnScroll || focused.current) return;
      if (Math.abs(y - anchor) < SCROLL_SLOP) return;
      setHidden(direction > 0 && y > 0);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [backToTopThreshold, hideOnScroll]);
  const toTop = () => {
    window.scrollTo({ top: 0, behavior: isMotionReduced() ? "auto" : "smooth" });
    if (topTargetId) {
      const target = document.getElementById(topTargetId);
      if (target) {
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
      }
    }
  };
  const backToTop = showBackToTop && scrolled;
  if (!children && !backToTop) return null;
  return (
    <div {...focusWithinProps} role="group" aria-label={t.group} className={className ? `ui-floating-actions ${className}` : "ui-floating-actions"} data-fixed={isFixed || undefined} data-hidden={hidden || undefined}>
      {children}
      {backToTop ? <Button variant="secondary" size="lg" icon={<ArrowUpIcon />} aria-label={t.backToTop} onPress={toTop} className="ui-floating-actions__top" /> : null}
    </div>
  );
}
