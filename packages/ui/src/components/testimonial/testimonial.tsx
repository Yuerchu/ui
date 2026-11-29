"use client";

import type { ReactNode, Ref } from "react";
import { Avatar } from "../avatar/avatar";
import "./testimonial.css";

/**
 * 展示用户评价或客户证言的引用组件，包含引语正文、头像、姓名与职位机构信息，支持单条大号突出或等高评价墙卡片两种规格。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface TestimonialProps {
  /** 评价正文或引语内容。 */
  quote: ReactNode;
  /** 评价人姓名。 */
  name: string;
  /** 职位与所在机构，例如“主理人 · 梧桐巷咖啡烘焙”（未命名为 `role`，避免与 ARIA `role` 属性冲突）。 */
  jobTitle?: string;
  /** 头像图片地址；未传入时默认显示姓名缩写。 */
  avatarSrc?: string;
  /**
   * 尺寸规格：`lg` 用于单条大号居中展示，`md` 用于评价墙网格中的等高卡片。
   * @default "md"
   */
  size?: "md" | "lg";
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向外层 `<figure>` 元素的引用。 */
  ref?: Ref<HTMLElement>;
}

/** 用户评价卡片，以 `<figure>` 关联 `<blockquote>` 引语与 `<figcaption>` 出处信息。 */
export function Testimonial({ quote, name, jobTitle, avatarSrc, size = "md", className, ref }: TestimonialProps) {
  return (
    <figure ref={ref} className={className ? `ui-testimonial ${className}` : "ui-testimonial"} data-size={size}>
      <blockquote className="ui-testimonial__quote">{quote}</blockquote>
      <figcaption className="ui-testimonial__author">
        <Avatar name={name} src={avatarSrc} size={size === "lg" ? "lg" : "md"} isDecorative />
        <span className="ui-testimonial__who">
          <span className="ui-testimonial__name">{name}</span>
          {jobTitle ? <span className="ui-testimonial__role">{jobTitle}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}
