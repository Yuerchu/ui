"use client";

import type { CSSProperties, ReactNode } from "react";
import { Children, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useStrings } from "../../lib/i18n";
import { masonryLayout } from "./masonry-layout";
import { masonryStrings } from "./masonry.strings";
import "./masonry.css";

/**
 * 将高度不一的卡片按当前最短列紧凑排布，并在容器变窄时自动减少列数，同时保持原始 DOM 浏览顺序。
 *
 * @packageDocumentation
 * @category 布局
 * @status 实验中
 */

export interface MasonryProps {
  /** 卡片列表内容，每个直接子元素占一个列表项；追加数据时请使用稳定的 `key`。 */
  children: ReactNode;
  /** 列表的可访问名称，未传入时使用默认文案。 */
  "aria-label"?: string;
  /**
   * 期望的最小列宽（像素），容器更窄时收为单列占满宽度。
   * @default 240
   */
  minColumnWidth?: number;
  /**
   * 允许的最大列数，必须为正整数。
   * @default 3
   */
  maxColumns?: number;
  /**
   * 卡片间距，对应预设间距档位。
   * @default "md"
   */
  gap?: "sm" | "md" | "lg";
  /** 自定义类名。 */
  className?: string;
}

/** 按当前最短列排布的瀑布流容器。初始渲染为普通网格，挂载后根据卡片实际高度计算定位，并在内容高度或容器宽度变化时自动重排。 */
export function Masonry({
  children,
  "aria-label": ariaLabel,
  minColumnWidth = 240,
  maxColumns = 3,
  gap = "md",
  className,
}: MasonryProps) {
  const t = useStrings(masonryStrings);
  const root = useRef<HTMLDivElement>(null);
  const items = useMemo(() => Children.toArray(children), [children]);
  const [measured, setMeasured] = useState({ width: 0, gap: 0, heights: [] as number[] });
  const layout = masonryLayout(measured.heights, measured.width, minColumnWidth, maxColumns, measured.gap);
  const ready = measured.width > 0 && measured.heights.length === items.length;
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const update = () => {
      const elements = [...el.children] as HTMLElement[];
      const next = {
        width: el.getBoundingClientRect().width,
        gap: Number.parseFloat(getComputedStyle(el).columnGap) || 0,
        heights: elements.map((item) => item.getBoundingClientRect().height),
      };
      setMeasured((previous) =>
        previous.width === next.width && previous.gap === next.gap &&
        previous.heights.length === next.heights.length && previous.heights.every((h, i) => h === next.heights[i])
          ? previous
          : next,
      );
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const item of el.children) observer.observe(item);
    return () => observer.disconnect();
  }, [items, minColumnWidth, maxColumns, gap]);
  const style = {
    "--ui-masonry-min": `${minColumnWidth}px`,
    ...(ready ? { height: layout.height } : {}),
  } as CSSProperties;
  return (
    <div
      ref={root}
      role="list"
      aria-label={ariaLabel ?? t.label}
      className={className ? `ui-masonry ${className}` : "ui-masonry"}
      style={style}
      data-gap={gap}
      data-ready={ready || null}
      data-columns={ready ? layout.columns : null}
    >
      {items.map((item, index) => {
        const position = ready ? layout.positions[index] : null;
        return (
          <div
            key={typeof item === "object" && item !== null && "key" in item ? item.key : index}
            role="listitem"
            className="ui-masonry__item"
            style={position ? { top: position.top, insetInlineStart: position.start, width: position.width } : {}}
          >
            {item}
          </div>
        );
      })}
    </div>
  );
}
