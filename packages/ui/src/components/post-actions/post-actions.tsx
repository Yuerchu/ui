"use client";

import type { ReactNode } from "react";
import { useId, useState } from "react";
import { VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { GiftIcon, ShareIcon, StarIcon, ThumbsUpIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { Dialog, DialogTrigger } from "../dialog/dialog";
import { linkStrings } from "../link/link.strings";
import { QRCode } from "../qr-code/qr-code";
import { Segment, SegmentedControl } from "../segmented-control/segmented-control";
import type { ToggleButtonProps } from "../toggle-button/toggle-button";
import { ToggleButton } from "../toggle-button/toggle-button";
import { postActionsStrings } from "./post-actions.strings";
import "./post-actions.css";

/**
 * 在文章末尾或侧栏展示点赞、收藏、打赏二维码与多渠道分享操作，支持按需启用各项功能。
 *
 * @packageDocumentation
 * @category 操作
 * @status 实验中
 */

/** 点赞或收藏按钮的配置项，透传 ToggleButton 的受控状态、计数与异步提交回调。 */
export type PostActionsToggle = Pick<ToggleButtonProps, "isSelected" | "defaultSelected" | "count" | "defaultCount" | "onChange" | "onCommit">;

export interface PostActionsTipMethod {
  /** 付款方式唯一标识。 */
  id: string;
  /** 付款方式名称，例如“微信”“支付宝”。 */
  label: string;
  /** 用于生成收款二维码的链接或编码内容。 */
  value: string;
}

export interface PostActionsTip {
  /** 支持的付款方式列表；多于一种时顶部展示切换控件。 */
  methods: readonly PostActionsTipMethod[];
  /** 显示在打赏对话框标题下方的说明文案。 */
  description?: ReactNode;
}

export interface PostActionsSharePlatform {
  /** 分享平台名称，例如“微博”。 */
  label: string;
  /** 拼接完成的目标分享地址，将在新窗口打开。 */
  href: string;
  /** 平台名称上方的装饰性图标。 */
  icon?: ReactNode;
}

export interface PostActionsShare {
  /** 待分享的文章链接，用于复制和生成二维码。 */
  url: string;
  /** 可选的外部社交平台分享入口列表。 */
  platforms?: readonly PostActionsSharePlatform[];
  /** 对话框底部的扩展插槽，例如放置生成分享海报按钮。 */
  poster?: ReactNode;
}

export interface PostActionsProps {
  /** 点赞按钮配置。 */
  like?: PostActionsToggle;
  /** 收藏按钮配置。 */
  favorite?: PostActionsToggle;
  /** 打赏二维码弹窗配置。 */
  tip?: PostActionsTip;
  /** 分享弹窗配置，包含平台列表、复制链接与二维码。 */
  share?: PostActionsShare;
  /** 附加在末尾的自定义操作项，例如“举报”按钮。 */
  children?: ReactNode;
  /**
   * 按钮尺寸。
   * @default "md"
   */
  size?: "sm" | "md";
  /** 操作组的可访问名称。 @default "文章操作"（英文界面 "Post actions"） */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 文章操作按钮组，包含带计数的切换按钮与焦点受管理的打赏、分享对话框。
 */
export function PostActions({ like, favorite, tip, share, children, size = "md", "aria-label": ariaLabel, className }: PostActionsProps) {
  const t = useStrings(postActionsStrings);
  return (
    <div role="group" aria-label={ariaLabel ?? t.group} className={className ? `ui-post-actions ${className}` : "ui-post-actions"} data-size={size}>
      {like ? <ToggleButton {...like} size={size} icon={<ThumbsUpIcon />}>{t.like}</ToggleButton> : null}
      {favorite ? <ToggleButton {...favorite} size={size} icon={<StarIcon />}>{t.favorite}</ToggleButton> : null}
      {tip && tip.methods.length ? (
        <DialogTrigger>
          <Button variant="secondary" size={size} icon={<GiftIcon />}>{t.tip}</Button>
          <Dialog heading={t.tipHeading} description={tip.description} size="sm">
            <TipBody methods={tip.methods} />
          </Dialog>
        </DialogTrigger>
      ) : null}
      {share ? (
        <DialogTrigger>
          <Button variant="secondary" size={size} icon={<ShareIcon />}>{t.share}</Button>
          <Dialog heading={t.shareHeading} size="sm">
            <ShareBody share={share} />
          </Dialog>
        </DialogTrigger>
      ) : null}
      {children}
    </div>
  );
}

function TipBody({ methods }: { methods: readonly PostActionsTipMethod[] }) {
  const t = useStrings(postActionsStrings);
  const [selected, setSelected] = useState(methods[0]!.id);
  const method = methods.find((m) => m.id === selected) ?? methods[0]!;
  return (
    <div className="ui-post-actions__dialog">
      {methods.length > 1 ? (
        <SegmentedControl aria-label={t.tipMethod} selectedKey={method.id} onSelectionChange={(key) => setSelected(String(key))}>
          {methods.map((m) => (
            <Segment key={m.id} id={m.id}>{m.label}</Segment>
          ))}
        </SegmentedControl>
      ) : null}
      <QRCode value={method.value} label={t.tipCode({ method: method.label })} />
      <p className="ui-post-actions__hint">{t.tipHint({ method: method.label })}</p>
    </div>
  );
}

function ShareBody({ share }: { share: PostActionsShare }) {
  const t = useStrings(postActionsStrings);
  const linkT = useStrings(linkStrings);
  const platformsId = useId();
  const platforms = share.platforms ?? [];
  return (
    <div className="ui-post-actions__dialog">
      {platforms.length ? (
        <section aria-labelledby={platformsId} className="ui-post-actions__section">
          <h3 id={platformsId} className="ui-post-actions__label">{t.sharePlatforms}</h3>
          <ul className="ui-post-actions__platforms">
            {platforms.map((p) => (
              <li key={p.label}>
                <AriaLink href={p.href} target="_blank" rel="noopener noreferrer" className="ui-post-actions__platform">
                  {p.icon ? <span className="ui-post-actions__platform-icon" aria-hidden="true">{p.icon}</span> : null}
                  {p.label}
                  <VisuallyHidden elementType="span">{linkT.newWindow}</VisuallyHidden>
                </AriaLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <div className="ui-post-actions__link">
        <span className="ui-post-actions__url">{share.url}</span>
        <CopyButton value={share.url} label={t.copyLink} copiedMessage={t.linkCopied} />
      </div>
      <QRCode value={share.url} label={t.shareCode} size={160} />
      <p className="ui-post-actions__hint">{t.shareHint}</p>
      {share.poster ? <div className="ui-post-actions__poster">{share.poster}</div> : null}
    </div>
  );
}
