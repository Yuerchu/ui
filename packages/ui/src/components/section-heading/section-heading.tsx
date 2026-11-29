"use client";

import type { ReactNode, Ref } from "react";
import "./section-heading.css";

/**
 * 渲染官网、落地页等展示型长页面的区块标题，支持配置上方短标签、语义标题级别与下方引导段落。
 * 字号随视口宽度自动缩放，建议首屏使用 `size="hero"`（全页最多一个），其余区块保持默认 `section`。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface SectionHeadingProps {
  /** 主标题内容。 */
  heading: ReactNode;
  /**
   * 语义标题级别，应随页面大纲结构设置（首屏通常为 `1`，其余区块为 `2`）；不影响视觉字号。
   * @default 2
   */
  level?: 1 | 2 | 3;
  /**
   * 视觉字号规格：`hero` 为随视口缩放的首屏大标题（每页最多使用一个），`section` 为常规区块标题。
   * @default "section"
   */
  size?: "hero" | "section";
  /** 标题上方的简短分类或状态标签，例如“定价”或“新功能”。 */
  eyebrow?: ReactNode;
  /** 标题下方的引导说明段落，行宽受正文最大宽度限制。 */
  lead?: ReactNode;
  /**
   * 水平对齐方式：首屏与独立区块一般使用居中对齐，左文右图布局可使用 `start`。
   * @default "center"
   */
  align?: "start" | "center";
  /** 根元素上的类名。 */
  className?: string;
  /** 指向根元素。 */
  ref?: Ref<HTMLElement>;
}

/**
 * 将短标签、主标题与引导段落组合在 `<header>` 容器中，其中 `eyebrow` 独立渲染在标题前而不计入标题大纲文本。
 */
export function SectionHeading({ heading, level = 2, size = "section", eyebrow, lead, align = "center", className, ref }: SectionHeadingProps) {
  const Heading = `h${level}` as const;
  return (
    <header ref={ref} className={className ? `ui-section-heading ${className}` : "ui-section-heading"} data-size={size} data-align={align}>
      {eyebrow ? <p className="ui-section-heading__eyebrow">{eyebrow}</p> : null}
      <Heading className="ui-section-heading__title">{heading}</Heading>
      {lead ? <p className="ui-section-heading__lead">{lead}</p> : null}
    </header>
  );
}
