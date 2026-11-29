"use client";

import type { ReactNode, Ref } from "react";
import { useState } from "react";
import { useHover, VisuallyHidden } from "react-aria";
import { Button } from "../button/button";
import { IconMorph } from "../icon-morph/icon-morph";
import { useStrings } from "../../lib/i18n";
import { logoCloudStrings } from "./logo-cloud.strings";
import "./logo-cloud.css";

/**
 * 展示合作客户、合作团队或联合机构标志列表的标志墙组件，支持静态换行排列与带暂停控制的缓慢横向无缝滚动。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface LogoCloudItem {
  /** 机构或品牌名称，提供给读屏朗读（图形本身对读屏隐藏，避免重复播报）。 */
  name: string;
  /** 标志图形或图片；推荐使用基于 `currentColor` 的单色 SVG，以自适应明暗主题。 */
  logo: ReactNode;
}

export interface LogoCloudProps {
  /** 标志墙上方的引导文案，例如“联合策展与馆藏支持机构”，同时作为列表的无障碍名称。 */
  label: string;
  /** 要展示的标志条目列表。 */
  items: LogoCloudItem[];
  /**
   * 是否开启缓慢横向无缝滚动；开启后会提供暂停与继续按钮，鼠标悬停时也会暂停，在减弱动效模式下保持静态单行。
   * @default false
   */
  isScrolling?: boolean;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向外层 `<section>` 元素的引用。 */
  ref?: Ref<HTMLElement>;
}

/** 标志墙组件，以 `label` 命名列表语义并逐项向读屏提供名称。 */
export function LogoCloud({ label, items, isScrolling = false, className, ref }: LogoCloudProps) {
  const t = useStrings(logoCloudStrings);
  const [paused, setPaused] = useState(false);
  // 鼠标悬停时也暂停（触屏上粘住的悬停 React Aria 已经排除）
  const { hoverProps, isHovered } = useHover({});
  const list = (hidden: boolean) => (
    <ul className="ui-logo-cloud__list" aria-label={hidden ? undefined : label} aria-hidden={hidden || undefined} inert={hidden}>
      {items.map((item) => (
        <li key={item.name} className="ui-logo-cloud__item">
          <span className="ui-logo-cloud__logo" aria-hidden="true">
            {item.logo}
          </span>
          <VisuallyHidden>{item.name}</VisuallyHidden>
        </li>
      ))}
    </ul>
  );
  return (
    <section ref={ref} className={className ? `ui-logo-cloud ${className}` : "ui-logo-cloud"} data-scrolling={isScrolling || undefined} data-paused={paused || undefined}>
      <div className="ui-logo-cloud__header">
        <p className="ui-logo-cloud__label">{label}</p>
        {isScrolling ? (
          <Button
            className="ui-logo-cloud__toggle"
            size="sm"
            variant="ghost"
            icon={<IconMorph icon="play" isActive={!paused} />}
            aria-label={paused ? t.resume : t.pause}
            onPress={() => setPaused((p) => !p)}
          />
        ) : null}
      </div>
      {isScrolling ? (
        // 两份首尾相接地滚：第二份只是视觉上的接续，对读屏隐藏、不可聚焦
        <div className="ui-logo-cloud__viewport" {...hoverProps} data-hovered={isHovered || undefined}>
          <div className="ui-logo-cloud__track">
            {list(false)}
            {list(true)}
          </div>
        </div>
      ) : (
        list(false)
      )}
    </section>
  );
}
