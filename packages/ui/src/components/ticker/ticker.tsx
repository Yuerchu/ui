"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { mergeProps, useFocusWithin, useHover, VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { ChevronDownIcon, ChevronUpIcon, PauseIcon, PlayIcon } from "../../lib/icons";
import { isMotionReduced } from "../../lib/motion";
import { Button } from "../button/button";
import { tickerStrings } from "./ticker.strings";
import "./ticker.css";

/**
 * 在单行区域内定时轮播多条简短公告，支持悬停或聚焦暂停以及上下条手动切换。
 * 当系统处于减弱动效模式时，自动停止轮播并关闭滑动动画。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface TickerItem {
  /** 条目的唯一标识。 */
  id: string;
  /** 公告正文内容。 */
  text: ReactNode;
  /** 点击跳转目标地址，传入后条目渲染为链接。 */
  href?: string;
}

export interface TickerProps {
  /** 按轮播顺序排列的公告条目列表。 */
  items: readonly TickerItem[];
  /**
   * 自动切换下一条的时间间隔（单位为毫秒）。
   * @default 4000
   */
  interval?: number;
  /** 读屏区域名称。 @default "公告"（英文界面 "Announcements"） */
  "aria-label"?: string;
  /** 前置装饰图标（如铃铛图标），仅作视觉点缀，对读屏隐藏。 */
  icon?: ReactNode;
  /** 根元素上的类名。 */
  className?: string;
}

/**
 * 渲染带有名称的公告区域，并在当前条目后附加仅读屏可见的序号提示（如“第 2 条，共 5 条”）。
 * 自动轮播不会强行插播打断阅读；手动翻页后焦点留在控制按钮上，方便向回浏览更新后的条目。
 */
export function Ticker({ items, interval = 4000, "aria-label": ariaLabel, icon, className }: TickerProps) {
  const t = useStrings(tickerStrings);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const [reduced, setReduced] = useState(false);
  const { hoverProps, isHovered } = useHover({});
  const { focusWithinProps } = useFocusWithin({ onFocusWithinChange: setHeld });
  useEffect(() => setReduced(isMotionReduced()), []);
  const count = items.length;
  const running = count > 1 && !paused && !held && !isHovered && !reduced;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), interval);
    return () => clearInterval(timer);
  }, [running, count, interval]);
  if (!count) return null;
  const current = items[index % count]!;
  const go = (step: number) => setIndex((i) => (i + step + count) % count);
  return (
    <section {...mergeProps(hoverProps, focusWithinProps)} aria-label={ariaLabel ?? t.label} className={className ? `ui-ticker ${className}` : "ui-ticker"}>
      {icon ? <span className="ui-ticker__icon" aria-hidden="true">{icon}</span> : null}
      <div className="ui-ticker__viewport">
        <p key={current.id} className="ui-ticker__item" data-animate={!reduced || undefined}>
          {current.href ? <AriaLink href={current.href} className="ui-ticker__link">{current.text}</AriaLink> : current.text}
          <VisuallyHidden elementType="span">，{t.position({ current: (index % count) + 1, total: count })}</VisuallyHidden>
        </p>
      </div>
      {count > 1 ? (
        <div className="ui-ticker__controls">
          <Button variant="ghost" size="sm" icon={<ChevronUpIcon />} aria-label={t.prev} onPress={() => go(-1)} />
          <Button variant="ghost" size="sm" icon={<ChevronDownIcon />} aria-label={t.next} onPress={() => go(1)} />
          {reduced ? null : (
            <Button variant="ghost" size="sm" icon={paused ? <PlayIcon /> : <PauseIcon />} aria-label={paused ? t.play : t.pause} onPress={() => setPaused(!paused)} />
          )}
        </div>
      ) : null}
    </section>
  );
}
