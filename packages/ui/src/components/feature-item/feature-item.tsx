"use client";

import type { ReactNode, Ref } from "react";
import "./feature-item.css";

/**
 * 展示产品特性或服务亮点的基础条目组件，包含装饰图标、标题、简短说明与可选跳转链接，常按网格或列表组合使用。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface FeatureItemProps {
  /** 特性标题，例如“鲜花冷链直达”。 */
  heading: ReactNode;
  /** 一两句补充说明文字。 */
  description?: ReactNode;
  /** 装饰性图标，仅作视觉装饰（对读屏隐藏）。 */
  icon?: ReactNode;
  /** 说明下方的跳转链接，例如 `<Link href="/delivery-zones">查看同城配送范围</Link>`，文案应明确指向目标页面。 */
  link?: ReactNode;
  /**
   * 排列方式：`stack` 为图标居上（适合网格），`inline` 为图标居左（适合窄列表）。
   * @default "stack"
   */
  layout?: "stack" | "inline";
  /**
   * 标题级别，按页面结构选。
   * @default 3
   */
  headingLevel?: 3 | 4;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向外层 `<div>` 元素的引用。 */
  ref?: Ref<HTMLDivElement>;
}

/** 单条功能特性介绍项。 */
export function FeatureItem({ heading, description, icon, link, layout = "stack", headingLevel = 3, className, ref }: FeatureItemProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div ref={ref} className={className ? `ui-feature-item ${className}` : "ui-feature-item"} data-layout={layout}>
      {icon ? (
        <span className="ui-feature-item__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <div className="ui-feature-item__body">
        <Heading className="ui-feature-item__heading">{heading}</Heading>
        {description ? <p className="ui-feature-item__description">{description}</p> : null}
        {link ? <div className="ui-feature-item__link">{link}</div> : null}
      </div>
    </div>
  );
}
