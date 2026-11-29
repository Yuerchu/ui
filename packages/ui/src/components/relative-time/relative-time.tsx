"use client";

import { useEffect, useRef, useState } from "react";
import { useHover, useLocale, VisuallyHidden } from "react-aria";
import { formatFullTime, formatRelativeTime, useNow } from "../../lib/format";
import { useStrings } from "../../lib/i18n";
import { relativeTimeStrings } from "./relative-time.strings";
import "./relative-time.css";

/**
 * 将时间格式化为易读的相对表述（如“3 分钟前”“昨天 14:20”），并随时间推进自动刷新，悬停时浮出完整时间与时区。
 * 若需固定格式日期请使用 React Aria 的 `useDateFormatter`，按天分组的事件流请使用 Timeline。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface RelativeTimeProps {
  /** 目标时间，支持 `Date` 实例、毫秒时间戳或 ISO 日期字符串。 */
  date: Date | number | string;
  /** 基准“当前时间”；未传入时默认使用系统时间并按需自动更新，静态页面或测试场景可传入固定值。 */
  now?: Date | number | string;
  /** 用于判定“今天 / 昨天”和时刻的 IANA 时区名称（如 `Asia/Shanghai`）；未传入时默认使用浏览器所在时区。 */
  timeZone?: string;
  /** 根元素上的类名。 */
  className?: string;
}

/**
 * 渲染为 `<time datetime="…">` 元素，并将相对时间与完整日期一并提供给屏幕阅读器。
 * 指针悬停 600 毫秒后会浮出完整时间与时区，仅供指针查看，不占用键盘 `Tab` 焦点；在 1 小时内每分钟更新，同一天内每小时更新，页面切回前台时立即校准。
 *
 * @promote date, now, timeZone
 */
export function RelativeTime({ date, now, timeZone, className }: RelativeTimeProps) {
  const t = useStrings(relativeTimeStrings);
  const { locale } = useLocale();
  const current = useNow([date], now);
  const text = formatRelativeTime(date, current, { locale, timeZone });
  const full = formatFullTime(date, { locale, timeZone });
  const ms = date instanceof Date ? date.getTime() : typeof date === "number" ? date : new Date(date).getTime();
  // 和 Tooltip 一样停 600 毫秒再显示，指针划过时不到处弹
  const [shown, setShown] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const { hoverProps, isHovered } = useHover({
    onHoverStart: () => {
      timer.current = setTimeout(() => setShown(true), 600);
    },
    onHoverEnd: () => {
      clearTimeout(timer.current);
      setShown(false);
    },
  });
  return (
    <time {...hoverProps} dateTime={Number.isNaN(ms) ? undefined : new Date(ms).toISOString()} className={className ? `ui-relative-time ${className}` : "ui-relative-time"} data-hovered={isHovered || undefined}>
      {text}
      <VisuallyHidden elementType="span">
        {t.sep}
        {full}
      </VisuallyHidden>
      {shown ? (
        <span className="ui-relative-time__full" aria-hidden="true">
          {full}
        </span>
      ) : null}
    </time>
  );
}
