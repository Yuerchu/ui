"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useNumberFormatter } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Avatar, AvatarGroup } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Link } from "../link/link";
import { RelativeTime } from "../relative-time/relative-time";
import { forumCardStrings } from "./forum-card.strings";
import "./forum-card.css";

/**
 * 提供论坛版块索引卡片（`ForumCard`）与版块详情页顶部信息栏（`ForumHeader`）。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface ForumCardProps {
  /** 版块名称。 */
  name: string;
  /** 版块主页链接地址，整张卡片都会指向该地址。 */
  href: string;
  /** 装饰性图标，可传入图片或 SVG。 */
  icon?: ReactNode;
  /** 版块简介，最多显示两行。 */
  description?: string;
  /** 主题总数。 */
  threads?: number;
  /** 帖子总数（含回复）。 */
  posts?: number;
  /** 今日新增帖子数，大于 0 时展示“今日 +N”徽章。 */
  today?: number;
  /** 最新一帖的标题、链接与发布时间。 */
  latest?: { title: string; href: string; date: Date | number | string };
  /**
   * 版块名称的标题层级。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 计算相对时间的基准时间。 */
  now?: Date | number | string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 论坛版块卡片，整个卡片区域可跳转至版块主页，底部的最新一帖链接保留独立点击与聚焦能力。
 */
export function ForumCard({ name, href, icon, description, threads, posts, today, latest, headingLevel = 3, now, className }: ForumCardProps) {
  const t = useStrings(forumCardStrings);
  const format = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const nameId = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={className ? `ui-forum-card ${className}` : "ui-forum-card"} aria-labelledby={nameId}>
      <div className="ui-forum-card__head">
        {icon ? <span className="ui-forum-card__icon" aria-hidden="true">{icon}</span> : null}
        <Heading className="ui-forum-card__name">
          <AriaLink id={nameId} href={href} className="ui-forum-card__link">
            {name}
          </AriaLink>
        </Heading>
        {today ? <Badge tone="accent" size="sm">{t.today({ count: format.format(today) })}</Badge> : null}
      </div>
      {description ? <p className="ui-forum-card__description">{description}</p> : null}
      {threads !== undefined || posts !== undefined ? (
        <dl className="ui-forum-card__stats">
          {threads !== undefined ? <Stat label={t.threads} value={format.format(threads)} /> : null}
          {posts !== undefined ? <Stat label={t.posts} value={format.format(posts)} /> : null}
        </dl>
      ) : null}
      {latest ? (
        <p className="ui-forum-card__latest">
          <span className="ui-forum-card__latest-label">{t.latest}</span>
          <Link variant="standalone" href={latest.href}>{latest.title}</Link>
          <RelativeTime date={latest.date} now={now} />
        </p>
      ) : null}
    </article>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="ui-forum-stat">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

export interface ForumHeaderProps {
  /** 版块名称，同时作为页面主标题。 */
  name: string;
  /** 装饰性图标，可传入图片或 SVG。 */
  icon?: ReactNode;
  /** 版块简介。 */
  description?: ReactNode;
  /** 主题总数。 */
  threads?: number;
  /** 帖子总数。 */
  posts?: number;
  /** 关注人数。 */
  followers?: number;
  /** 版主名单及可选的头像与主页链接。 */
  moderators?: readonly { name: string; avatar?: string; href?: string }[];
  /** 右侧操作区，通常放置关注切换按钮、发帖按钮或版规入口。 */
  actions?: ReactNode;
  /**
   * 版块名称的标题层级。
   * @default 1
   */
  headingLevel?: 1 | 2;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 论坛版块页顶部区域，以 `<header>` 承载版块标题、简介、统计数据、版主列表与操作按钮。
 */
export function ForumHeader({ name, icon, description, threads, posts, followers, moderators, actions, headingLevel = 1, className }: ForumHeaderProps) {
  const t = useStrings(forumCardStrings);
  const format = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const Heading = `h${headingLevel}` as const;
  const hasStats = threads !== undefined || posts !== undefined || followers !== undefined;
  return (
    <header className={className ? `ui-forum-header ${className}` : "ui-forum-header"}>
      {icon ? <span className="ui-forum-header__icon" aria-hidden="true">{icon}</span> : null}
      <div className="ui-forum-header__main">
        <Heading className="ui-forum-header__name">{name}</Heading>
        {description ? <p className="ui-forum-header__description">{description}</p> : null}
        {hasStats || moderators?.length ? (
          <div className="ui-forum-header__facts">
            {hasStats ? (
              <dl className="ui-forum-card__stats">
                {threads !== undefined ? <Stat label={t.threads} value={format.format(threads)} /> : null}
                {posts !== undefined ? <Stat label={t.posts} value={format.format(posts)} /> : null}
                {followers !== undefined ? <Stat label={t.followers} value={format.format(followers)} /> : null}
              </dl>
            ) : null}
            {moderators?.length ? (
              <div className="ui-forum-header__moderators">
                <span>{t.moderators}</span>
                {/* 名字就写在旁边，头像组只做装饰 */}
                <span aria-hidden="true">
                  <AvatarGroup size="sm" aria-label={t.moderators}>
                    {moderators.map((m) => (
                      <Avatar key={m.name} name={m.name} src={m.avatar} />
                    ))}
                  </AvatarGroup>
                </span>
                <span className="ui-forum-header__moderator-names">
                  {moderators.map((m, i) => (
                    <span key={m.name}>
                      {i > 0 ? "、" : null}
                      {m.href ? <Link variant="standalone" href={m.href}>{m.name}</Link> : m.name}
                    </span>
                  ))}
                </span>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
      {actions ? <div className="ui-forum-header__actions">{actions}</div> : null}
    </header>
  );
}
