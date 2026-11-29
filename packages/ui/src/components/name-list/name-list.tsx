"use client";

import type { ReactNode } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { splitList } from "../../lib/format";
import { formatStrings } from "../../lib/format.strings";
import { useStrings } from "../../lib/i18n";
import { nameListStrings } from "./name-list.strings";
import "./name-list.css";

/**
 * 按当前语言环境连接并列举人名或对象，超出上限时折叠为可交互的“另外 N 人”提示。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface NameListProps {
  /** 按展示顺序排列的名称列表。 */
  names: string[];
  /** 最多展示的名称段数；超出时保留前 `max - 1` 项并折叠其余部分，未传入时全部列出。 */
  max?: number;
  /** 连接词类型：`conjunction` 表示“和”，`disjunction` 表示“或”。 */
  type?: "conjunction" | "disjunction";
  /** 自定义折叠文案，默认显示“另外 N 人”或英文 `N others`，列举非人物对象时可重写。 */
  rest?: (count: number) => string;
  /** 点击折叠项时的回调，传入后“另外 N 人”渲染为按钮并接收被折叠的名称列表。 */
  onShowRest?: (hidden: string[]) => void;
  /** 自定义每个名称的渲染方式（如加粗或渲染为链接），默认输出纯文本。 */
  renderName?: (name: string, index: number) => ReactNode;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 基于 `Intl.ListFormat` 的行内名称列举组件，可将折叠提示渲染为名称为“查看另外 N 人”的可点击按钮。
 *
 * @promote names, max, onShowRest
 */
export function NameList({ names, max, type = "conjunction", rest, onShowRest, renderName, className }: NameListProps) {
  const t = useStrings(nameListStrings);
  const f = useStrings(formatStrings);
  const { locale } = useLocale();
  const { shown, hidden } = splitList(names, max);
  const restText = hidden.length ? (rest ?? ((count: number) => f.others({ count })))(hidden.length) : "";
  const items = hidden.length ? [...shown, restText] : shown;
  // 按语言拆成“名字 / 连接词”几段，名字和“另外 N 人”可以单独渲染
  const parts = new Intl.ListFormat(locale, { type }).formatToParts(items);
  let index = 0;
  return (
    <span className={className ? `ui-name-list ${className}` : "ui-name-list"}>
      {parts.map((part, i) => {
        if (part.type === "literal") return part.value;
        const n = index++;
        if (hidden.length && n === shown.length) {
          return onShowRest ? (
            <AriaButton key={i} className="ui-name-list__rest" aria-label={t.showRest({ rest: restText })} onPress={() => onShowRest(hidden)}>
              {part.value}
            </AriaButton>
          ) : (
            <span key={i} className="ui-name-list__rest-text">
              {part.value}
            </span>
          );
        }
        return renderName ? <span key={i}>{renderName(part.value, n)}</span> : part.value;
      })}
    </span>
  );
}
