"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useHover, useLocale, useMove } from "react-aria";
import { useStrings } from "../../lib/i18n";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon } from "../../lib/icons";
import { useMotionTokens } from "../../lib/motion";
import { Button } from "../button/button";
import { carouselStrings } from "./carousel.strings";
import "./carousel.css";

/**
 * 在一组幻灯片间切换展示的轮播容器，提供前后翻页、页码跳转与触屏滑动；默认不自动播放，开启后在悬停或焦点进入时会暂停或停止。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface CarouselSlide {
  /** 幻灯片的唯一标识。 */
  id: string;
  /** 幻灯片名称，将与序号和总数一同提供给读屏。 */
  label: string;
  /** 幻灯片内容；若包含图片请提前声明尺寸，避免切换时高度跳动。 */
  children: ReactNode;
}

export interface CarouselProps {
  /** 幻灯片列表；未显示的幻灯片仍保留 DOM，内部状态不会因切换而丢失。 */
  slides: readonly CarouselSlide[];
  /** 轮播区域的无障碍名称，例如“本期特展导览”。 */
  "aria-label"?: string;
  /** 当前展示的幻灯片 id（受控）。 */
  selectedKey?: string;
  /** 初始默认展示的幻灯片 id，默认从第一项开始。 */
  defaultSelectedKey?: string;
  /** 当前幻灯片切换时的回调，参数为新的幻灯片 id。 */
  onSelectionChange?: (key: string) => void;
  /**
   * 是否开启首尾循环翻页。
   * @default true
   */
  loop?: boolean;
  /**
   * 是否开启自动播放并显示播放与暂停按钮。减弱动效模式下不会自动翻页，仍可手动切换。
   * @default false
   */
  autoPlay?: boolean;
  /** 自动翻页时间间隔（毫秒），最小 1000ms，默认 5000ms。 */
  interval?: number;
  /** 自定义根元素类名。 */
  className?: string;
}

/** 轮播容器。手动翻页时通过 `polite` 实时区域播报当前项且不移动焦点；自动播放期间暂停播报以免打断读屏。 */
export function Carousel({
  slides,
  "aria-label": ariaLabel,
  selectedKey,
  defaultSelectedKey,
  onSelectionChange,
  loop = true,
  autoPlay = false,
  interval,
  className,
}: CarouselProps) {
  const t = useStrings(carouselStrings);
  const m = useMotionTokens();
  const { direction } = useLocale();
  const [ownKey, setOwnKey] = useState(defaultSelectedKey ?? slides[0]?.id ?? "");
  const [playing, setPlaying] = useState(autoPlay);
  useEffect(() => setPlaying(autoPlay), [autoPlay]);
  const [hidden, setHidden] = useState(false);
  const viewport = useRef<HTMLDivElement>(null);
  const drag = useRef(0);
  const cancelled = useRef(false);
  const current = Math.max(0, slides.findIndex((slide) => slide.id === (selectedKey ?? ownKey)));
  const { hoverProps, isHovered } = useHover({});
  const rotate = autoPlay && playing && !isHovered && !hidden && m.duration.carousel > 0 && slides.length > 1;
  const choose = (index: number) => {
    if (!slides.length) return;
    const next = loop ? (index + slides.length) % slides.length : Math.max(0, Math.min(slides.length - 1, index));
    if (next === current) return;
    setOwnKey(slides[next]!.id);
    onSelectionChange?.(slides[next]!.id);
  };
  const manual = (index: number) => { setPlaying(false); choose(index); };
  const advance = useRef(choose);
  advance.current = choose;
  useEffect(() => {
    if (!rotate || (!loop && current === slides.length - 1)) return;
    const delay = interval != null && Number.isFinite(interval) ? Math.max(1000, interval) : m.duration.carousel * 1000;
    const timer = setInterval(() => advance.current(current + 1), delay);
    return () => clearInterval(timer);
  }, [rotate, current, slides.length, interval, loop, m.duration.carousel]);

  useEffect(() => {
    const update = () => setHidden(document.visibilityState === "hidden");
    update();
    document.addEventListener("visibilitychange", update);
    const cancel = () => { cancelled.current = true; };
    window.addEventListener("pointercancel", cancel, true);
    window.addEventListener("blur", cancel);
    return () => {
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("pointercancel", cancel, true);
      window.removeEventListener("blur", cancel);
    };
  }, []);

  const { moveProps } = useMove({
    onMoveStart() { drag.current = 0; setPlaying(false); },
    onMove(event) { if (event.pointerType !== "keyboard") drag.current += event.deltaX; },
    onMoveEnd() {
      if (cancelled.current) return;
      const threshold = Math.max(40, (viewport.current?.clientWidth ?? 0) * 0.15);
      if (Math.abs(drag.current) < threshold) return;
      const forward = direction === "rtl" ? drag.current > 0 : drag.current < 0;
      advance.current(current + (forward ? 1 : -1));
    },
  });
  const beginSwipe = (target: EventTarget | null) => {
    if (target instanceof Element && target.closest("a, button, input, select, textarea, [contenteditable]:not([contenteditable=false])")) return false;
    // useMove 的 onMoveStart 在第一次移动才触发，取消状态必须在实际按下时重置，不能覆盖按下后发生的 blur。
    cancelled.current = false;
    drag.current = 0;
    return true;
  };
  const swipeProps: HTMLAttributes<HTMLDivElement> = {
    onPointerDown: (event) => { if (moveProps.onPointerDown && beginSwipe(event.target)) moveProps.onPointerDown(event); },
    onMouseDown: (event) => { if (moveProps.onMouseDown && beginSwipe(event.target)) moveProps.onMouseDown(event); },
    onTouchStart: (event) => { if (moveProps.onTouchStart && beginSwipe(event.target)) moveProps.onTouchStart(event); },
  };

  return (
    <section {...hoverProps} onFocusCapture={() => setPlaying(false)} aria-roledescription={t.role}
      aria-label={ariaLabel ?? t.label} className={className ? `ui-carousel ${className}` : "ui-carousel"}>
      {autoPlay && slides.length > 1 ? (
        <div className="ui-carousel__rotation">
          <Button variant="ghost" size="sm" icon={<PlayIcon />} onPress={() => setPlaying(true)}>{t.play}</Button>
          <Button variant="ghost" size="sm" icon={<PauseIcon />} onPress={() => setPlaying(false)}>{t.pause}</Button>
        </div>
      ) : null}
      <div {...swipeProps} onDragStart={(event) => event.preventDefault()} ref={viewport} className="ui-carousel__viewport" aria-live={rotate ? "off" : "polite"} aria-atomic="true">
        {slides.length ? slides.map((slide, index) => (
          <div key={slide.id} role="group" aria-roledescription={t.slideRole}
            aria-label={t.slide({ position: index + 1, total: slides.length, label: slide.label })}
            className="ui-carousel__slide" hidden={index !== current}>
            {slide.children}
          </div>
        )) : <p>{t.empty}</p>}
      </div>
      <div className="ui-carousel__controls">
        <Button variant="secondary" size="sm" icon={<ChevronLeftIcon />} aria-label={t.previous}
          isDisabled={slides.length < 2 || (!loop && current === 0)} onPress={() => manual(current - 1)} />
        <div className="ui-carousel__pages" role="group" aria-label={t.select}>
          {slides.map((slide, index) => (
            <Button key={slide.id} variant={index === current ? "primary" : "ghost"} size="sm"
              aria-label={t.go({ position: index + 1 })} aria-current={index === current ? "true" : "false"}
              onPress={() => manual(index)}>{index + 1}</Button>
          ))}
        </div>
        <Button variant="secondary" size="sm" icon={<ChevronRightIcon />} aria-label={t.next}
          isDisabled={slides.length < 2 || (!loop && current === slides.length - 1)} onPress={() => manual(current + 1)} />
      </div>
    </section>
  );
}
