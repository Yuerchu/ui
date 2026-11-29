"use client";

import type { FormEvent, ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { useFocusRing, useNumberFormatter } from "react-aria";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { MoreIcon, ThumbsUpIcon } from "../../lib/icons";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Link } from "../link/link";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Pagination } from "../pagination/pagination";
import { RelativeTime } from "../relative-time/relative-time";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import { TextArea } from "../text-area/text-area";
import { TextField } from "../text-field/text-field";
import { ToggleButton } from "../toggle-button/toggle-button";
import { commentThreadStrings } from "./comment-thread.strings";
import "./comment-thread.css";

/**
 * 展示两层结构的评论与问答讨论区，支持排序筛选、发表回复、点赞、操作菜单、分页与回答采纳。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface CommentAuthor {
  /** 作者显示名称。 */
  name: string;
  /** 头像图片地址。 */
  avatar?: string;
  /** 个人主页链接，传入时名称渲染为链接。 */
  href?: string;
  /** 名称旁的徽章，例如等级或认证标识。 */
  badge?: ReactNode;
}

export interface CommentItem {
  id: string;
  author: CommentAuthor;
  /** 评论正文内容。 */
  content: ReactNode;
  /** 发表时间。 */
  date: Date | number | string;
  /** 点赞总数（包含当前用户）。 */
  likes?: number;
  /** 当前用户是否已点赞。 */
  isLiked?: boolean;
  /** 是否置顶，仅对第一层评论生效。 */
  isPinned?: boolean;
  /** 是否为正文作者发表，开启后名称旁显示“作者”徽章。 */
  isByAuthor?: boolean;
  /** 是否已被提问者采纳，仅对第一层评论生效。 */
  isAccepted?: boolean;
  /** 被回复对象的名称，用于第二层回复中显示“回复 某某”。 */
  replyTo?: string;
  /** 该评论下的第二层回复列表，按展示顺序排列。 */
  replies?: readonly CommentItem[];
  /** 回复总数，大于当前 `replies` 长度时显示“展开其余 N 条回复”。 */
  replyCount?: number;
}

export interface CommentSubmitContext {
  /** 被回复的评论项，发表顶层新评论时为空。 */
  replyTo?: CommentItem;
  /** 游客模式下填写的昵称与邮箱。 */
  guest?: { name: string; email: string };
}

export interface CommentThreadProps {
  /** 当前页的第一层评论列表，每条可附带二级回复。 */
  comments: readonly CommentItem[];
  /** 评论总数，显示在区域标题旁。 */
  total?: number;
  /**
   * 排序方式。
   * @default "latest"
   */
  sort?: "latest" | "hot";
  /** 切换排序时的回调，传入后显示排序控件。 */
  onSortChange?: (sort: "latest" | "hot") => void;
  /** 是否开启“只看作者”筛选。 */
  onlyAuthor?: boolean;
  /** 切换“只看作者”时的回调，传入后显示该复选框。 */
  onOnlyAuthorChange?: (onlyAuthor: boolean) => void;
  /**
   * 当前浏览者身份：`member` 为已登录用户，`guest` 为游客，`signedOut` 为未登录状态，`muted` 为禁言状态。
   * @default "member"
   */
  viewer?: "member" | "guest" | "signedOut" | "muted";
  /** 未登录状态下展示的登录入口，例如“登录”按钮。 */
  signIn?: ReactNode;
  /** 禁言状态下展示的说明文案，例如解禁时间。 */
  mutedMessage?: ReactNode;
  /** 提交评论或回复的回调；返回 `false` 或抛出异常时保留输入并播报失败，否则清空输入。 */
  onSubmit?: (text: string, context: CommentSubmitContext) => void | boolean | Promise<void | boolean>;
  /** 发表框左下角的扩展工具插槽，可放入表情或图片上传等按钮。 */
  composerTools?: ReactNode;
  /** 点赞或取消点赞的回调；返回 `false` 或抛出异常时自动回滚计数与状态。 */
  onLike?: (comment: CommentItem, liked: boolean) => void | boolean | Promise<void | boolean>;
  /** 为每条评论生成“更多操作”菜单项（如举报、删除），传入后显示菜单按钮。 */
  menuItems?: (comment: CommentItem) => readonly { id: string; label: string; tone?: "default" | "danger" }[];
  /** 选择“更多操作”菜单项时的回调。 */
  onMenuAction?: (comment: CommentItem, action: string) => void;
  /** 点击“展开其余 N 条回复”时的加载回调。 */
  onLoadReplies?: (comment: CommentItem) => void;
  /**
   * 采纳回答的回调；传入且尚无已采纳评论时，第一层评论会显示“采纳”按钮。
   * 返回 `false` 或抛出异常时播报失败，成功后应将对应评论的 `isAccepted` 设为 `true`。
   */
  onAccept?: (comment: CommentItem) => void | boolean | Promise<void | boolean>;
  /** 当前页码（从 1 开始），与 `totalPages` 配合显示分页。 */
  page?: number;
  /** 总页数，大于 1 时显示分页控件。 */
  totalPages?: number;
  /** 切换页码时的回调。 */
  onPageChange?: (page: number) => void;
  /** 计算相对时间的基准时间。 */
  now?: Date | number | string;
  /** 评论区标题。 @default "评论"（英文界面 "Comments"） */
  heading?: ReactNode;
  /**
   * 标题层级。
   * @default 2
   */
  headingLevel?: 2 | 3;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 评论与问答讨论区，支持受控排序筛选、焦点管理良好的内联回复框，以及问答采纳流程。
 */
export function CommentThread(props: CommentThreadProps) {
  const { comments, total, sort = "latest", onSortChange, onlyAuthor = false, onOnlyAuthorChange, viewer = "member", signIn, mutedMessage, onSubmit, composerTools, page, totalPages, onPageChange, heading, headingLevel = 2, className } = props;
  const t = useStrings(commentThreadStrings);
  const format = useNumberFormatter();
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const canWrite = viewer === "member" || viewer === "guest";
  return (
    <section aria-labelledby={headingId} className={className ? `ui-comment-thread ${className}` : "ui-comment-thread"}>
      <div className="ui-comment-thread__header">
        <Heading id={headingId} className="ui-comment-thread__heading">
          {heading ?? t.heading}
          {total !== undefined ? <span className="ui-comment-thread__total">{format.format(total)}</span> : null}
        </Heading>
        {onSortChange || onOnlyAuthorChange ? (
          <div className="ui-comment-thread__toolbar">
            {onOnlyAuthorChange ? (
              <Checkbox isSelected={onlyAuthor} onChange={onOnlyAuthorChange}>
                {t.onlyAuthor}
              </Checkbox>
            ) : null}
            {onSortChange ? (
              <SegmentedControl size="sm" aria-label={t.sort} selectedKey={sort} onSelectionChange={(key) => onSortChange(key === "hot" ? "hot" : "latest")}>
                <Segment id="latest">{t.latest}</Segment>
                <Segment id="hot">{t.hot}</Segment>
              </SegmentedControl>
            ) : null}
          </div>
        ) : null}
      </div>
      {canWrite ? (
        <CommentForm label={t.write} isGuest={viewer === "guest"} tools={composerTools} onSubmit={(text, guest) => onSubmit?.(text, { guest })} />
      ) : (
        <div className="ui-comment-thread__notice" data-viewer={viewer}>
          <p>{viewer === "muted" ? mutedMessage ?? t.muted : t.signedOut}</p>
          {viewer === "signedOut" ? signIn : null}
        </div>
      )}
      {comments.length ? (
        <ul aria-label={t.list} className="ui-comment-thread__list">
          {comments.map((comment) => (
            <li key={comment.id}>
              <Comment comment={comment} props={props} canWrite={canWrite} canAccept={!!props.onAccept && !comments.some((c) => c.isAccepted)} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="ui-comment-thread__empty">{t.empty}</p>
      )}
      {page !== undefined && totalPages !== undefined && totalPages > 1 ? (
        <Pagination page={page} totalPages={totalPages} onChange={onPageChange} aria-label={t.pages} />
      ) : null}
    </section>
  );
}

function Comment({ comment, props, canWrite, canAccept = false, isReply = false }: { comment: CommentItem; props: CommentThreadProps; canWrite: boolean; canAccept?: boolean; isReply?: boolean }) {
  const { viewer = "member", onSubmit, onLike, menuItems, onMenuAction, onLoadReplies, onAccept, now } = props;
  const t = useStrings(commentThreadStrings);
  const format = useNumberFormatter();
  const nameId = useId();
  const [replying, setReplying] = useState(false);
  const [accepting, setAccepting] = useState(false);
  const replyButton = useRef<HTMLButtonElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const { focusProps, isFocusVisible } = useFocusRing();
  const accepted = !isReply && comment.isAccepted;
  const accept = async () => {
    if (accepting) return;
    setAccepting(true);
    let ok = true;
    try {
      ok = (await onAccept?.(comment)) !== false;
    } catch {
      ok = false;
    }
    setAccepting(false);
    if (!ok) {
      announce(t.acceptFailed, "assertive");
      return;
    }
    announce(t.acceptedOf({ name: comment.author.name }));
    // “采纳”按钮随之消失，焦点放到这条评论上（它通常被排到了最前面）
    requestAnimationFrame(() => articleRef.current?.focus());
  };
  const items = menuItems?.(comment) ?? [];
  const replies = comment.replies ?? [];
  const more = (comment.replyCount ?? replies.length) - replies.length;
  const closeReply = () => {
    setReplying(false);
    // 回复框收起后焦点回到“回复”按钮
    requestAnimationFrame(() => replyButton.current?.focus());
  };
  return (
    <article {...focusProps} ref={articleRef} tabIndex={-1} data-focus-visible={isFocusVisible || undefined} className="ui-comment" aria-labelledby={nameId} data-reply={isReply || undefined} data-accepted={accepted || undefined}>
      <Avatar name={comment.author.name} src={comment.author.avatar} size={isReply ? "sm" : "md"} isDecorative />
      <div className="ui-comment__main">
        <div className="ui-comment__meta">
          <span className="ui-comment__name">
            {/* 读屏用“某某的评论”命名整条评论；看得见的只有名字 */}
            <span id={nameId} hidden>{t.commentOf({ name: comment.author.name })}</span>
            {comment.author.href ? <Link variant="standalone" href={comment.author.href}>{comment.author.name}</Link> : comment.author.name}
          </span>
          {comment.isByAuthor ? <Badge tone="accent" size="sm">{t.author}</Badge> : null}
          {comment.author.badge}
          {comment.isPinned && !isReply ? <Badge size="sm">{t.pinned}</Badge> : null}
          {accepted ? <Badge tone="success" size="sm" hasDot>{t.accepted}</Badge> : null}
          {comment.replyTo ? (
            <span className="ui-comment__reply-to">
              {t.replyTo} <span className="ui-comment__reply-target">{comment.replyTo}</span>
            </span>
          ) : null}
        </div>
        <div className="ui-comment__content">{comment.content}</div>
        <div className="ui-comment__actions">
          <RelativeTime date={comment.date} now={now} className="ui-comment__time" />
          <ToggleButton variant="ghost" size="sm" icon={<ThumbsUpIcon />} defaultSelected={comment.isLiked} defaultCount={comment.likes ?? 0}
            isDisabled={viewer === "signedOut"} onCommit={onLike ? (liked) => onLike(comment, liked) : undefined}>
            {t.like}
          </ToggleButton>
          {canWrite ? (
            <Button ref={replyButton} variant="ghost" size="sm" aria-expanded={replying} onPress={() => setReplying(!replying)}>
              {t.reply}
            </Button>
          ) : null}
          {canAccept && !isReply ? (
            <Button variant="ghost" size="sm" isPending={accepting} onPress={accept}>
              {t.accept}
            </Button>
          ) : null}
          {items.length ? (
            <MenuTrigger>
              <Button variant="ghost" size="sm" icon={<MoreIcon />} aria-label={t.more} />
              <Menu onAction={(key) => onMenuAction?.(comment, String(key))}>
                {items.map((item) => (
                  <MenuItem key={item.id} id={item.id} tone={item.tone}>
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
            </MenuTrigger>
          ) : null}
        </div>
        {replying ? (
          <CommentForm
            label={t.replyLabel({ name: comment.author.name })}
            isGuest={viewer === "guest"}
            focusOnMount
            onCancel={closeReply}
            onSubmit={async (text, guest) => {
              const result = await onSubmit?.(text, { replyTo: comment, guest });
              if (result !== false) closeReply();
              return result;
            }}
          />
        ) : null}
        {replies.length || more > 0 ? (
          <ul aria-label={t.replies({ name: comment.author.name })} className="ui-comment__replies">
            {replies.map((reply) => (
              <li key={reply.id}>
                <Comment comment={reply} props={props} canWrite={canWrite} isReply />
              </li>
            ))}
            {more > 0 ? (
              <li>
                <Button variant="ghost" size="sm" onPress={() => onLoadReplies?.(comment)}>
                  {t.moreReplies({ count: format.format(more) })}
                </Button>
              </li>
            ) : null}
          </ul>
        ) : null}
      </div>
    </article>
  );
}

function CommentForm({
  label,
  isGuest,
  tools,
  focusOnMount,
  onCancel,
  onSubmit,
}: {
  label: string;
  isGuest: boolean;
  tools?: ReactNode;
  focusOnMount?: boolean;
  onCancel?: () => void;
  onSubmit: (text: string, guest?: { name: string; email: string }) => void | boolean | Promise<void | boolean>;
}) {
  const t = useStrings(commentThreadStrings);
  const [text, setText] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // 回复框是点“回复”打开的：打开时把焦点放进去（只在挂载时一次，不用 autoFocus 属性）
  useEffect(() => {
    if (focusOnMount) inputRef.current?.focus();
  }, [focusOnMount]);
  const ready = text.trim() !== "" && (!isGuest || name.trim() !== "");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!ready || pending) return;
    setPending(true);
    let ok = true;
    try {
      ok = (await onSubmit(text.trim(), isGuest ? { name: name.trim(), email: email.trim() } : undefined)) !== false;
    } catch {
      ok = false;
    }
    setPending(false);
    if (ok) {
      setText("");
      announce(t.posted);
    } else {
      announce(t.failed, "assertive");
    }
  };
  return (
    <form className="ui-comment-form" onSubmit={submit}>
      {isGuest ? (
        <div className="ui-comment-form__guest">
          <TextField size="sm" label={t.guestName} value={name} onChange={setName} isRequired autoComplete="nickname" />
          <TextField size="sm" type="email" label={t.guestEmail} value={email} onChange={setEmail} autoComplete="email" />
        </div>
      ) : null}
      <TextArea aria-label={label} placeholder={t.placeholder} value={text} onChange={setText} rows={onCancel ? 2 : 3} maxRows={10} ref={inputRef}
        onKeyDown={(event) => {
          if (event.key === "Escape" && onCancel) onCancel();
        }} />
      <div className="ui-comment-form__footer">
        {tools ? <div className="ui-comment-form__tools">{tools}</div> : null}
        <div className="ui-comment-form__buttons">
          {onCancel ? (
            <Button variant="ghost" size="sm" onPress={onCancel}>
              {t.cancel}
            </Button>
          ) : null}
          <Button type="submit" size="sm" isDisabled={!ready} isPending={pending}>
            {onCancel ? t.send : t.submit}
          </Button>
        </div>
      </div>
    </form>
  );
}
