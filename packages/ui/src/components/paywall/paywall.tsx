"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { CircleCheckIcon, LockIcon } from "../../lib/icons";
import { paywallStrings } from "./paywall.strings";
import "./paywall.css";

/**
 * 展示受限内容的条件解锁面板，支持登录、评论、付费、积分兑换、会员专享与认证六种门限状态，解锁后在原地显示受保护内容并妥善衔接焦点。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export type PaywallCondition = "login" | "comment" | "purchase" | "points" | "membership" | "verified";

export interface PaywallPrice {
  /** 当前价格；当 `condition` 为 `"points"` 时表示所需积分数。 */
  amount: number;
  /** 原价，展示为删除线价格。 */
  original?: number;
  /** 会员专享价。 */
  member?: number;
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
}

export interface PaywallProps {
  /** 解锁内容所需满足的条件，决定默认标题文案。 */
  condition: PaywallCondition;
  /** 是否已满足解锁条件；为 `true` 时渲染 `children`。 */
  isUnlocked?: boolean;
  /** 解锁后展示的内容；锁定时不会渲染，但敏感内容仍须在服务端校验权限后再下发，避免仅依赖前端隐藏。 */
  children?: ReactNode;
  /** 锁定框标题，默认根据 `condition` 生成（例如“付费内容”“会员专享”）。 */
  heading?: ReactNode;
  /** 标题下方的补充说明，例如“包含实拍噪点测试原片与拆修排查清单”。 */
  description?: ReactNode;
  /** 价格信息，包含现价、删除线原价与会员价，适用于付费或积分兑换场景。 */
  price?: PaywallPrice;
  /** 已售出或已兑换数量。 */
  sold?: number;
  /** 锁定框内的引导按钮，例如“购买”“登录”或“开通会员”。 */
  action?: ReactNode;
  /** 锁定状态下展示在锁定框上方的前置预览内容（例如前几张缩略图或章节目录）。 */
  preview?: ReactNode;
  /** 解锁后展示在内容顶部的状态提示文字。 @default "已解锁"（英文界面 "Unlocked"） */
  unlockedMessage?: string;
  /**
   * 锁定框标题的级别。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 受限内容付费解锁面板。由锁定态切换为解锁态时会实时播报解锁提示；
 * 若解锁前焦点位于锁定框内，解锁后焦点会自动移至提示语上以便继续向后浏览。
 */
export function Paywall({
  condition,
  isUnlocked = false,
  children,
  heading,
  description,
  price,
  sold,
  action,
  preview,
  unlockedMessage,
  headingLevel = 3,
  className,
}: PaywallProps) {
  const t = useStrings(paywallStrings);
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const message = unlockedMessage ?? t.unlocked;
  const wasUnlocked = useRef(isUnlocked);
  // 焦点是否在锁定框里（例如刚按了“购买”）：解锁后按钮没了，焦点会掉到 body
  const hadFocus = useRef(false);
  const messageRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    // 只在这一页上刚解锁时播报，一打开就已解锁的不读
    if (isUnlocked && !wasUnlocked.current) {
      announce(message);
      // 焦点随按钮一起消失了：放到解锁提示上，Tab 从这里继续往下
      const active = document.activeElement;
      if (hadFocus.current && (!active || active === document.body)) messageRef.current?.focus();
    }
    wasUnlocked.current = isUnlocked;
    hadFocus.current = false;
  }, [isUnlocked, message]);
  const root = className ? `ui-paywall ${className}` : "ui-paywall";
  if (isUnlocked) {
    return (
      <div className={root} data-state="unlocked">
        <p ref={messageRef} tabIndex={-1} className="ui-paywall__unlocked">
          <CircleCheckIcon />
          {message}
        </p>
        <div className="ui-paywall__content">{children}</div>
      </div>
    );
  }
  return (
    <div
      className={root}
      data-state="locked"
      onFocus={() => {
        hadFocus.current = true;
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) hadFocus.current = false;
      }}
    >
      {preview ? <div className="ui-paywall__preview">{preview}</div> : null}
      <section className="ui-paywall__box" aria-labelledby={headingId}>
        <span className="ui-paywall__icon" aria-hidden="true">
          <LockIcon />
        </span>
        <Heading id={headingId} className="ui-paywall__heading">
          {heading ?? t[condition]}
        </Heading>
        {description ? <p className="ui-paywall__description">{description}</p> : null}
        {price ? <Price price={price} isPoints={condition === "points"} /> : null}
        {action ? <div className="ui-paywall__action">{action}</div> : null}
        {sold !== undefined ? <Sold count={sold} /> : null}
      </section>
    </div>
  );
}

function Price({ price, isPoints }: { price: PaywallPrice; isPoints: boolean }) {
  const t = useStrings(paywallStrings);
  const money = useNumberFormatter({ style: "currency", currency: price.currency ?? "CNY" });
  const plain = useNumberFormatter();
  const format = (value: number) => (isPoints ? t.pointsValue({ count: plain.format(value) }) : money.format(value));
  return (
    <p className="ui-paywall__price">
      <VisuallyHidden elementType="span">{t.price} </VisuallyHidden>
      <span className="ui-paywall__amount">{format(price.amount)}</span>
      {price.original !== undefined ? (
        <s className="ui-paywall__original">
          <VisuallyHidden elementType="span">{t.original} </VisuallyHidden>
          {format(price.original)}
        </s>
      ) : null}
      {price.member !== undefined ? <span className="ui-paywall__member">{t.member({ price: format(price.member) })}</span> : null}
    </p>
  );
}

function Sold({ count }: { count: number }) {
  const t = useStrings(paywallStrings);
  const format = useNumberFormatter();
  return <p className="ui-paywall__sold">{t.sold({ count: format.format(count) })}</p>;
}
