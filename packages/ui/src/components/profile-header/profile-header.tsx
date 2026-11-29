"use client";

import type { ReactNode } from "react";
import { VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { Avatar } from "../avatar/avatar";
import "./profile-header.css";

/**
 * 展示个人主页顶部的封面、大头像、昵称徽章、简介、补充资料、统计数据及关注等操作。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface ProfileStat {
  /** 统计项名称，例如“粉丝”。 */
  label: string;
  /** 已经格式化好的统计数值，例如“1.2万”。 */
  value: ReactNode;
  /** 点击统计数值后跳转的地址（如粉丝列表），传入后渲染为链接。 */
  href?: string;
}

export interface ProfileHeaderProps {
  /** 用户昵称，同时作为区域标题。 */
  name: string;
  /** 头像图片地址。 */
  avatar?: string;
  /** 装饰性头像框，可传入图片或 SVG。 */
  avatarFrame?: ReactNode;
  /** 头像右下角的角标，例如认证图标。 */
  avatarBadge?: ReactNode;
  /** 角标的语义说明（如“已认证”），会附加在昵称后向读屏读出。 */
  avatarBadgeLabel?: string;
  /** 装饰性封面图地址；未传入时展示浅色底背景。 */
  cover?: string;
  /** 昵称后的徽章行，可用于展示等级、认证或勋章。 */
  badges?: ReactNode;
  /** 个人简介。 */
  bio?: ReactNode;
  /** 简介下方的补充信息，例如所在地、加入时间或个人主页链接。 */
  meta?: ReactNode;
  /** 统计信息列表（如关注、粉丝、获赞、文章数）。 */
  stats?: readonly ProfileStat[];
  /** 操作区内容，例如关注切换按钮、私信或编辑资料按钮。 */
  actions?: ReactNode;
  /**
   * 昵称标题层级。
   * @default 1
   */
  headingLevel?: 1 | 2;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 个人主页头部区块，使用 `<header>` 组织封面、压边头像及响应式换行的操作按钮与统计信息。
 */
export function ProfileHeader({ name, avatar, avatarFrame, avatarBadge, avatarBadgeLabel, cover, badges, bio, meta, stats, actions, headingLevel = 1, className }: ProfileHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <header className={className ? `ui-profile-header ${className}` : "ui-profile-header"}>
      <div className="ui-profile-header__cover">{cover ? <img src={cover} alt="" /> : null}</div>
      <div className="ui-profile-header__body">
        <div className="ui-profile-header__top">
          <span className="ui-profile-header__avatar">
            <Avatar name={name} src={avatar} size="xl" frame={avatarFrame} badge={avatarBadge} isDecorative />
          </span>
          {actions ? <div className="ui-profile-header__actions">{actions}</div> : null}
        </div>
        <div className="ui-profile-header__identity">
          <Heading className="ui-profile-header__name">
            {name}
            {avatarBadge && avatarBadgeLabel ? <VisuallyHidden elementType="span">{`，${avatarBadgeLabel}`}</VisuallyHidden> : null}
          </Heading>
          {badges ? <div className="ui-profile-header__badges">{badges}</div> : null}
        </div>
        {bio ? <p className="ui-profile-header__bio">{bio}</p> : null}
        {meta ? <div className="ui-profile-header__meta">{meta}</div> : null}
        {stats?.length ? (
          <dl className="ui-profile-header__stats">
            {stats.map((stat) => (
              <div key={stat.label} className="ui-profile-header__stat">
                <dt>{stat.label}</dt>
                <dd>{stat.href ? <AriaLink href={stat.href} className="ui-profile-header__stat-link">{stat.value}</AriaLink> : stat.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
    </header>
  );
}
