"use client";

import { LogoCloud } from "./logo-cloud";

/** 示例合作机构占位标志（单色跟随当前文字颜色）。 */
function Mark({ text }: { text: string }) {
  return (
    <svg viewBox="0 0 120 32" fill="currentColor" aria-hidden="true">
      <circle cx="12" cy="16" r="8" />
      <text x="26" y="21" fontSize="14" fontWeight="600" fontFamily="system-ui, sans-serif">
        {text}
      </text>
    </svg>
  );
}

const ITEMS = ["江南博物院", "金陵古建馆", "吴越丝绸馆", "西泠印学社", "徽州工艺馆", "海上文献馆"].map((name) => ({ name, logo: <Mark text={name} /> }));

/**
 * 静态标志墙：自动居中换行展示联合策展与馆藏支持机构。
 */
export function Static() {
  return <LogoCloud label="联合策展与馆藏支持机构" items={ITEMS} />;
}

/**
 * 横向无缝滚动标志墙：提供暂停/继续控制按钮，悬停暂停，减弱动效模式下静止为单行。
 */
export function Scrolling() {
  return <LogoCloud label="联合策展与馆藏支持机构" items={ITEMS} isScrolling />;
}
