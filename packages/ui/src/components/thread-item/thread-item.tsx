"use client";

import type { ReactNode } from "react";
import { Children, isValidElement, useId } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Link } from "../link/link";
import { RelativeTime } from "../relative-time/relative-time";
import { threadItemStrings } from "./thread-item.strings";
import "./thread-item.css";

/**
 * 展示论坛或问答社区的帖子列表行，包含状态徽章、标题摘要、热评摘录、缩略图、作者版块与回复浏览统计。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export type ThreadStatus = "pinned" | "featured" | "solved" | "poll" | "pending";

export interface ThreadInfo {
  /** 帖子标题。 */
  title: string;
  /** 帖子链接地址，整行点击都会跳转至该地址。 */
  href: string;
  /** 状态徽章列表，按传入顺序展示在标题前方。 */
  statuses?: readonly ThreadStatus[];
  /** 正文摘要，最多展示两行。 */
  excerpt?: string;
  /** 装饰性缩略图地址，对屏幕阅读器隐藏。 */
  cover?: string;
  /** 发帖作者信息，传入 `href` 时作者名称渲染为独立链接。 */
  author: { name: string; avatar?: string; href?: string };
  /** 所属版块信息，传入 `href` 时版块名称渲染为独立链接。 */
  forum?: { label: string; href?: string };
  /** 发帖时间。 */
  date: Date | number | string;
  /** 回复总数。 */
  replies?: number;
  /** 浏览总数。 */
  views?: number;
  /** 热评摘录信息，包含评论作者与摘录正文。 */
  hotComment?: { author: string; text: string };
  /** 最后回复信息，包含回复作者与时间。 */
  lastReply?: { author: string; date: Date | number | string };
}

export interface ThreadItemProps {
  /** 帖子数据对象。 */
  thread: ThreadInfo;
  /**
   * 标题层级。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 计算相对时间的基准时间。 */
  now?: Date | number | string;
  /** 自定义类名。 */
  className?: string;
}

const TONES: Record<ThreadStatus, "neutral" | "accent" | "success" | "warning"> = {
  pinned: "accent",
  featured: "warning",
  solved: "success",
  poll: "neutral",
  pending: "neutral",
};

/**
 * 论坛帖子列表项，整行区域可跳转至帖子详情，作者与版块链接保留独立点击与聚焦能力。
 */
export function ThreadItem({ thread, headingLevel = 3, now, className }: ThreadItemProps) {
  const t = useStrings(threadItemStrings);
  const compact = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const stat = (label: string, value: number | undefined) =>
    value === undefined ? null : (
      <div className="ui-thread-item__stat">
        <dt>{label}</dt>
        <dd>{compact.format(value)}</dd>
      </div>
    );
  return (
    <article className={className ? `ui-thread-item ${className}` : "ui-thread-item"} aria-labelledby={titleId} data-pending={thread.statuses?.includes("pending") || undefined}>
      {/* 网格放在里面一层：article 是容器，容器查询按它的宽度切换这一层的排法（容器不能查询自己） */}
      <div className="ui-thread-item__layout">
        <Avatar name={thread.author.name} src={thread.author.avatar} isDecorative />
        <div className="ui-thread-item__main">
          <Heading className="ui-thread-item__title">
            {thread.statuses?.length ? (
              <span className="ui-thread-item__statuses">
                {thread.statuses.map((status) => (
                  <Badge key={status} tone={TONES[status]} size="sm">{t[status]}</Badge>
                ))}
              </span>
            ) : null}
            <AriaLink id={titleId} href={thread.href} className="ui-thread-item__link">
              {thread.title}
            </AriaLink>
          </Heading>
          {thread.excerpt ? <p className="ui-thread-item__excerpt">{thread.excerpt}</p> : null}
          {thread.hotComment ? (
            <p className="ui-thread-item__hot">
              <Badge size="sm">{t.hotComment}</Badge>
              <span className="ui-thread-item__hot-author">{thread.hotComment.author}：</span>
              {thread.hotComment.text}
            </p>
          ) : null}
          <div className="ui-thread-item__meta">
            {thread.author.href ? <Link variant="standalone" href={thread.author.href}>{thread.author.name}</Link> : <span>{thread.author.name}</span>}
            <RelativeTime date={thread.date} now={now} />
            {thread.forum ? (thread.forum.href ? <Link variant="standalone" href={thread.forum.href}>{thread.forum.label}</Link> : <span>{thread.forum.label}</span>) : null}
            {thread.lastReply ? (
              <span className="ui-thread-item__last">
                {t.lastReply({ name: thread.lastReply.author })}
                <VisuallyHidden elementType="span">，</VisuallyHidden>
                <RelativeTime date={thread.lastReply.date} now={now} />
              </span>
            ) : null}
          </div>
        </div>
        {thread.replies !== undefined || thread.views !== undefined ? (
          <dl className="ui-thread-item__stats">
            {stat(t.replies, thread.replies)}
            {stat(t.views, thread.views)}
          </dl>
        ) : null}
        {thread.cover ? <img className="ui-thread-item__cover" src={thread.cover} alt="" loading="lazy" decoding="async" /> : null}
      </div>
    </article>
  );
}

export interface ThreadListProps {
  /** 按展示顺序排列的 `ThreadItem` 列表项。 */
  children: ReactNode;
  /** 列表的可访问名称，例如“全部帖子”。 */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/** 承载一组 `ThreadItem` 的无序列表容器，各项之间自动添加分隔线。 */
export function ThreadList({ children, "aria-label": ariaLabel, className }: ThreadListProps) {
  return (
    <ul aria-label={ariaLabel} className={className ? `ui-thread-list ${className}` : "ui-thread-list"}>
      {Children.toArray(children).map((child, index) => (
        <li key={isValidElement(child) && child.key !== null ? child.key : index}>{child}</li>
      ))}
    </ul>
  );
}
