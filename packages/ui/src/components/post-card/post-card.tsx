"use client";

import type { ReactNode } from "react";
import { Children, createContext, isValidElement, useContext, useId } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { EyeIcon, MessageIcon, ThumbsUpIcon } from "../../lib/icons";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Link } from "../link/link";
import { RelativeTime } from "../relative-time/relative-time";
import { postCardStrings } from "./post-card.strings";
import "./post-card.css";

/**
 * 展示文章或帖子的标题、摘要、封面与元信息，支持纯文字、左文右图、网格卡片、侧栏迷你条和热榜五种排法。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export type PostCardVariant = "text" | "media" | "card" | "mini" | "ranked";

export interface PostCardPost {
  /** 文章标题。 */
  title: string;
  /** 文章链接地址，整张卡片都会指向该地址。 */
  href: string;
  /** 文章摘要；纯文字排法最多显示两行，网格卡片最多显示三行。 */
  excerpt?: string;
  /** 装饰性封面或缩略图地址，对屏幕阅读器隐藏。 */
  cover?: string;
  /** 作者信息，传入 `href` 时作者名称渲染为独立链接。 */
  author?: { name: string; avatar?: string; href?: string };
  /** 分类信息，传入 `href` 时分类名称渲染为独立链接。 */
  category?: { label: string; href?: string };
  /** 发布时间，支持 `Date`、毫秒时间戳或 ISO 字符串，自动显示为相对时间。 */
  date?: Date | number | string;
  /** 阅读量。 */
  views?: number;
  /** 点赞数。 */
  likes?: number;
  /** 评论数。 */
  comments?: number;
  /** 是否在标题前显示“置顶”角标。 */
  isPinned?: boolean;
  /** 是否在标题前显示“付费”角标。 */
  isPaid?: boolean;
}

export interface PostCardProps {
  /** 文章或帖子的数据对象。 */
  post: PostCardPost;
  /**
   * 卡片布局形态：`text` 为纯文字列表，`media` 为左文右图，`card` 为顶部封面卡片，`mini` 为侧栏迷你条，`ranked` 为带名次的热榜条目。
   * 在 `PostList` 内会自动继承列表的排法。
   * @default "text"
   */
  variant?: PostCardVariant;
  /** 热榜条目名次；在 `PostList` 内会自动按顺序编号。 */
  rank?: number;
  /**
   * 标题层级。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 计算相对时间的基准时间，未传入时取当前系统时间。 */
  now?: Date | number | string;
  /** 自定义类名。 */
  className?: string;
}

interface ListContext {
  variant: PostCardVariant;
  rank: number;
}

const PostListContext = createContext<ListContext | null>(null);

/** 每种排法显示哪些元信息 */
const META: Record<PostCardVariant, { excerpt: boolean; cover: boolean; author: boolean; category: boolean; date: boolean; likes: boolean; comments: boolean }> = {
  text: { excerpt: true, cover: false, author: true, category: true, date: true, likes: true, comments: true },
  media: { excerpt: true, cover: true, author: true, category: true, date: true, likes: true, comments: true },
  card: { excerpt: true, cover: true, author: true, category: true, date: true, likes: true, comments: true },
  mini: { excerpt: false, cover: true, author: false, category: false, date: true, likes: false, comments: false },
  ranked: { excerpt: false, cover: false, author: false, category: false, date: false, likes: false, comments: false },
};

/**
 * 以标题链接作为主可访问名称的文章卡片，点击空白区域可跳转至正文，作者与分类链接仍支持独立点击。
 */
export function PostCard({ post, variant, rank, headingLevel = 3, now, className }: PostCardProps) {
  const t = useStrings(postCardStrings);
  const list = useContext(PostListContext);
  const kind = variant ?? list?.variant ?? "text";
  const position = rank ?? list?.rank;
  const show = META[kind];
  const titleId = useId();
  const compact = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const Heading = `h${headingLevel}` as const;
  const stat = (key: "views" | "likes" | "comments", icon: ReactNode) =>
    post[key] === undefined ? null : (
      <span key={key} className="ui-post-card__stat">
        {icon}
        <VisuallyHidden elementType="span">{t[key]} </VisuallyHidden>
        {compact.format(post[key])}
      </span>
    );
  const meta = [
    show.author && post.author ? (
      <span key="author" className="ui-post-card__author">
        <Avatar name={post.author.name} src={post.author.avatar} size="sm" isDecorative />
        {post.author.href ? (
          <Link variant="standalone" href={post.author.href}>
            {post.author.name}
          </Link>
        ) : (
          post.author.name
        )}
      </span>
    ) : null,
    show.category && post.category ? (
      <span key="category">{post.category.href ? <Link variant="standalone" href={post.category.href}>{post.category.label}</Link> : post.category.label}</span>
    ) : null,
    show.date && post.date !== undefined ? <RelativeTime key="date" date={post.date} now={now} /> : null,
    stat("views", <EyeIcon />),
    show.likes ? stat("likes", <ThumbsUpIcon />) : null,
    show.comments ? stat("comments", <MessageIcon />) : null,
  ].filter(Boolean);
  return (
    <article className={className ? `ui-post-card ${className}` : "ui-post-card"} data-variant={kind} aria-labelledby={titleId}>
      {kind === "ranked" && position !== undefined ? (
        <span className="ui-post-card__rank" data-top={position <= 3 || undefined}>
          {/* 在 PostList（有序列表）里读屏已经会读出第几项，名次只做装饰 */}
          <span aria-hidden="true">{position}</span>
          {list?.variant === "ranked" ? null : <VisuallyHidden elementType="span">{t.rank({ rank: position })}</VisuallyHidden>}
        </span>
      ) : null}
      {show.cover && post.cover ? <img className="ui-post-card__cover" src={post.cover} alt="" loading="lazy" decoding="async" /> : null}
      <div className="ui-post-card__content">
        <Heading className="ui-post-card__title">
          {post.isPinned || post.isPaid ? (
            <span className="ui-post-card__badges">
              {post.isPinned ? <Badge tone="accent" size="sm">{t.pinned}</Badge> : null}
              {post.isPaid ? <Badge tone="warning" size="sm">{t.paid}</Badge> : null}
            </span>
          ) : null}
          <AriaLink id={titleId} href={post.href} className="ui-post-card__link">
            {post.title}
          </AriaLink>
        </Heading>
        {show.excerpt && post.excerpt ? <p className="ui-post-card__excerpt">{post.excerpt}</p> : null}
        {meta.length ? <div className="ui-post-card__meta">{meta}</div> : null}
      </div>
    </article>
  );
}

export interface PostListProps {
  /** 按展示顺序排列的 `PostCard` 列表项。 */
  children: ReactNode;
  /**
   * 子卡片统一使用的布局排法；`card` 会排成自适应网格，`ranked` 会渲染为自动编号的有序列表。
   * @default "text"
   */
  variant?: PostCardVariant;
  /** 列表的可访问名称，例如“最新文章”“本周热榜”。 */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/** 承载一组 `PostCard` 的列表容器，`ranked` 排法使用 `<ol>` 自动编号，其余排法使用 `<ul>`。 */
export function PostList({ children, variant = "text", "aria-label": ariaLabel, className }: PostListProps) {
  const List = variant === "ranked" ? "ol" : "ul";
  const items = Children.toArray(children);
  return (
    <List aria-label={ariaLabel} className={className ? `ui-post-list ${className}` : "ui-post-list"} data-variant={variant}>
      {items.map((child, index) => (
        <li key={isValidElement(child) && child.key !== null ? child.key : index} className="ui-post-list__item">
          <PostListContext.Provider value={{ variant, rank: index + 1 }}>{child}</PostListContext.Provider>
        </li>
      ))}
    </List>
  );
}
