"use client";

import type { ReactNode, Ref } from "react";
import { SectionHeading } from "../section-heading/section-heading";
import "./cta-band.css";

/**
 * 页面收尾的行动号召横幅，包含标题、简短说明和一至两个操作按钮，用于在页面底部引导用户完成下一步转化。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface CtaBandProps {
  /** 横幅主标题，例如“预约本季特展入馆时段”。 */
  heading: ReactNode;
  /** 标题下方的补充说明文案。 */
  lead?: ReactNode;
  /** 操作按钮区域，通常包含一个主按钮，必要时可搭配一个次按钮。 */
  actions: ReactNode;
  /**
   * 标题级别，按页面结构选。
   * @default 2
   */
  headingLevel?: 2 | 3;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向外层 `<section>` 元素的引用。 */
  ref?: Ref<HTMLElement>;
}

/** 行动号召横幅，外层为 `<section>` 区域，标题通过 `SectionHeading` 渲染。 */
export function CtaBand({ heading, lead, actions, headingLevel = 2, className, ref }: CtaBandProps) {
  return (
    <section ref={ref} className={className ? `ui-cta-band ${className}` : "ui-cta-band"}>
      <SectionHeading level={headingLevel} heading={heading} lead={lead} />
      <div className="ui-cta-band__actions">{actions}</div>
    </section>
  );
}
