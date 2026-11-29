"use client";

import { motion } from "motion/react";
import type { CSSProperties } from "react";
import { useMotionTokens } from "../../lib/motion";
import "./icon-morph.css";

/**
 * 用于在两种关联状态间连续形变的装饰性图标，适合菜单与关闭、加号与关闭、展开与收起、播放与暂停等切换场景。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface IconMorphProps {
  /**
   * 图标类型：`menu`（菜单与关闭）、`plus`（加号与关闭）、`chevron`（向下与向上箭头）、`play`（播放与暂停）。
   */
  icon: "menu" | "plus" | "chevron" | "play";
  /** 是否处于第二种状态（关闭、向上或暂停）。 */
  isActive: boolean;
  /** 自定义类名；图标尺寸默认跟随 `--icon-size`，颜色继承 `currentColor`。 */
  className?: string;
}

/** 所有变换都以图标中心（24 网格的 12, 12）为原点 */
const ORIGIN: CSSProperties = { transformBox: "view-box", transformOrigin: "12px 12px" };

/** 菜单的一条线（16 长）和关闭图标的一条斜线（转 45° 之前，约 14.1 长，和内置的关闭图标一样） */
const MENU_LINE = "M4 12H20";
const X_LINE = "M4.93 12H19.07";

/** 播放：三角形从中间分成两半（都是四个点，第二半有两个点重合），暂停：两根竖条。点数相同，形状可以插值 */
const PLAY = ["M6 4L12 8.5L12 15.5L6 20Z", "M12 8.5L18 12L18 12L12 15.5Z"];
const PAUSE = ["M5 4L9 4L9 20L5 20Z", "M15 4L19 4L19 20L15 20Z"];

/**
 * 弹簧形变装饰性图标组件，始终对读屏隐藏（`aria-hidden="true"`）。
 */
export function IconMorph({ icon, isActive, className }: IconMorphProps) {
  const m = useMotionTokens();
  const t = m.spring;
  return (
    <svg
      className={className ? `ui-icon-morph ${className}` : "ui-icon-morph"}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      data-icon={icon}
      data-active={isActive || undefined}
    >
      {icon === "menu" ? (
        <>
          {/* 三条线都画在中线上，用平移排开；关闭时上下两条回到中线并旋转成 ×，中间那条收掉。
              线变短改的是路径本身（不用 scaleX：Motion 先旋转后缩放，横向缩放会把 45° 拉歪） */}
          <motion.path style={ORIGIN} initial={false} animate={isActive ? { d: X_LINE, y: 0, rotate: 45 } : { d: MENU_LINE, y: -6, rotate: 0 }} transition={t} />
          <motion.path d={MENU_LINE} style={ORIGIN} initial={false} animate={{ scaleX: isActive ? 0 : 1, opacity: isActive ? 0 : 1 }} transition={t} />
          <motion.path style={ORIGIN} initial={false} animate={isActive ? { d: X_LINE, y: 0, rotate: -45 } : { d: MENU_LINE, y: 6, rotate: 0 }} transition={t} />
        </>
      ) : icon === "plus" ? (
        <motion.g style={ORIGIN} initial={false} animate={{ rotate: isActive ? 45 : 0 }} transition={t}>
          <path d="M5 12H19M12 5V19" />
        </motion.g>
      ) : icon === "chevron" ? (
        <motion.g style={ORIGIN} initial={false} animate={{ rotate: isActive ? 180 : 0 }} transition={t}>
          <path d="M6 9L12 15L18 9" />
        </motion.g>
      ) : (
        <>
          {PLAY.map((d, i) => (
            <motion.path key={i} initial={false} animate={{ d: isActive ? PAUSE[i] : d }} transition={t} />
          ))}
        </>
      )}
    </svg>
  );
}
