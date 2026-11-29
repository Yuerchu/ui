"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useNumberFormatter } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Badge } from "../badge/badge";
import type { StepItem } from "../steps/steps";
import { Steps } from "../steps/steps";
import type { TimelineItem } from "../timeline/timeline";
import { Timeline } from "../timeline/timeline";
import { orderCardStrings } from "./order-card.strings";
import "./order-card.css";

/**
 * 提供订单摘要卡片（`OrderCard`）与完整订单详情视图（`OrderDetail`），用于订单列表浏览与单笔订单状态追踪。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface OrderItem {
  /** 商品名称。 */
  name: string;
  /** 商品缩略图地址，仅作视觉装饰。 */
  image?: string;
  /** 商品规格描述，例如“11 枝礼盒装 / 雾面牛皮纸”。 */
  spec?: string;
  /** 商品单价。 */
  price: number;
  /** 购买数量。 */
  quantity: number;
}

export interface OrderStatus {
  /** 状态文案，例如“待发货”“已完成”。 */
  label: string;
  /**
   * 颜色语义：accent 进行中、success 完成、warning 需要处理、danger 失败或取消、neutral 其他。
   * @default "neutral"
   */
  tone?: "neutral" | "accent" | "success" | "warning" | "danger";
}

export interface OrderCardProps {
  /** 订单编号。 */
  orderNumber: string;
  /** 订单详情链接；传入后订单号将渲染为可点击链接。 */
  href?: string;
  /** 订单状态。 */
  status: OrderStatus;
  /** 订单号旁的补充信息，例如门店名称或下单时间。 */
  meta?: ReactNode;
  /** 订单商品列表；单种商品时展示详情行，多种商品时展示前四张缩略图与总件数。 */
  items: readonly OrderItem[];
  /** 实付总金额。 */
  total: number;
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
  /** 卡片底部的操作按钮，例如“查看物流”“确认收货”“评价”。 */
  actions?: ReactNode;
  /**
   * 订单号的标题级别。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 自定义根元素类名。 */
  className?: string;
}

function ItemRow({ item, money }: { item: OrderItem; money: { format: (value: number) => string } }) {
  const t = useStrings(orderCardStrings);
  const count = useNumberFormatter();
  return (
    <li className="ui-order-item">
      <span className="ui-order-item__media">{item.image ? <img src={item.image} alt="" /> : null}</span>
      <span className="ui-order-item__info">
        <span className="ui-order-item__name">{item.name}</span>
        {item.spec ? <span className="ui-order-item__spec">{item.spec}</span> : null}
      </span>
      <span className="ui-order-item__price">
        <span>{money.format(item.price)}</span>
        <span className="ui-order-item__quantity">{t.quantity({ count: count.format(item.quantity) })}</span>
      </span>
    </li>
  );
}

/**
 * 订单摘要卡片。使用 `<article>` 语义并以订单号命名，状态通过文字徽章传达。
 */
export function OrderCard({ orderNumber, href, status, meta, items, total, currency = "CNY", actions, headingLevel = 3, className }: OrderCardProps) {
  const t = useStrings(orderCardStrings);
  const money = useNumberFormatter({ style: "currency", currency });
  const count = useNumberFormatter();
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  const pieces = items.reduce((sum, item) => sum + item.quantity, 0);
  const title = t.order({ id: orderNumber });
  return (
    <article className={className ? `ui-order-card ${className}` : "ui-order-card"} aria-labelledby={titleId}>
      <div className="ui-order-card__head">
        <Heading id={titleId} className="ui-order-card__number">
          {href ? <AriaLink href={href} className="ui-order-card__link">{title}</AriaLink> : title}
        </Heading>
        {meta ? <span className="ui-order-card__meta">{meta}</span> : null}
        <Badge tone={status.tone ?? "neutral"} size="sm">{status.label}</Badge>
      </div>
      {items.length === 1 ? (
        <ul className="ui-order-card__items" aria-label={t.items}>
          <ItemRow item={items[0]!} money={money} />
        </ul>
      ) : (
        <div className="ui-order-card__thumbs">
          <span className="ui-order-card__thumb-row" aria-hidden="true">
            {items.slice(0, 4).map((item, index) => (
              <span key={index} className="ui-order-item__media">{item.image ? <img src={item.image} alt="" /> : null}</span>
            ))}
          </span>
          <span className="ui-order-card__count">{t.count({ count: count.format(pieces) })}</span>
        </div>
      )}
      <div className="ui-order-card__foot">
        <span className="ui-order-card__total">
          {t.paid} <strong>{money.format(total)}</strong>
        </span>
        {actions ? <div className="ui-order-card__actions">{actions}</div> : null}
      </div>
    </article>
  );
}

export interface OrderFee {
  /** 费用项目名称，例如“商品总价”“配送费”“满减优惠”。 */
  label: string;
  /** 金额；优惠项目传入正数并标记 `isDiscount`，展示时会自动加上减号。 */
  amount: number;
  /** 是否为优惠减免项；开启后前缀显示减号并以警示色突出显示。 */
  isDiscount?: boolean;
}

export interface OrderDetailProps {
  /** 订单当前状态，显示在详情顶部。 */
  status: OrderStatus;
  /** 状态说明文案，例如“骑手已取件，预计 14:30 送达”。 */
  statusDescription?: ReactNode;
  /** 订单进度步骤及当前步骤索引（从 0 开始）。 */
  progress?: { steps: StepItem[]; current: number };
  /** 收货人姓名、联系电话与配送地址。 */
  address?: { name: string; phone: string; address: string };
  /** 订单包含的商品列表。 */
  items: readonly OrderItem[];
  /** 费用明细列表，按展示顺序排列。 */
  fees?: readonly OrderFee[];
  /** 实付总金额。 */
  total: number;
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
  /** 物流轨迹节点列表，通常按时间倒序排列。 */
  logistics?: TimelineItem[];
  /** 售后进度步骤及当前步骤索引。 */
  afterSales?: { steps: StepItem[]; current: number };
  /** 订单基础信息列表，例如订单号、下单时间与支付方式。 */
  info?: readonly { label: string; value: ReactNode }[];
  /** 底部操作按钮，例如“申请售后”“确认收货”。 */
  actions?: ReactNode;
  /**
   * 各子区块小标题（如收货地址、商品）的级别；页面主标题为 `<h1>` 时使用 2。
   * @default 2
   */
  headingLevel?: 2 | 3;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 订单详情视图，按子区块组织收货地址、商品与费用明细、物流轨迹及订单信息。
 */
export function OrderDetail({ status, statusDescription, progress, address, items, fees, total, currency = "CNY", logistics, afterSales, info, actions, headingLevel = 2, className }: OrderDetailProps) {
  const t = useStrings(orderCardStrings);
  const money = useNumberFormatter({ style: "currency", currency });
  return (
    <div className={className ? `ui-order-detail ${className}` : "ui-order-detail"}>
      <div className="ui-order-detail__status">
        <Badge tone={status.tone ?? "neutral"}>{status.label}</Badge>
        {statusDescription ? <p>{statusDescription}</p> : null}
      </div>
      {progress ? <Steps aria-label={t.progress} items={progress.steps} current={progress.current} /> : null}
      {address ? (
        <Section level={headingLevel} heading={t.address}>
          <p className="ui-order-detail__address">
            <span>
              {address.name} {address.phone}
            </span>
            <span>{address.address}</span>
          </p>
        </Section>
      ) : null}
      <Section level={headingLevel} heading={t.items}>
        <ul className="ui-order-card__items">
          {items.map((item, index) => (
            <ItemRow key={index} item={item} money={money} />
          ))}
        </ul>
        <dl className="ui-order-detail__fees">
          {fees?.map((fee) => (
            <div key={fee.label} data-discount={fee.isDiscount || undefined}>
              <dt>{fee.label}</dt>
              <dd>{fee.isDiscount ? `-${money.format(fee.amount)}` : money.format(fee.amount)}</dd>
            </div>
          ))}
          <div className="ui-order-detail__paid">
            <dt>{t.paid}</dt>
            <dd>{money.format(total)}</dd>
          </div>
        </dl>
      </Section>
      {logistics?.length ? (
        <Section level={headingLevel} heading={t.logistics}>
          <Timeline aria-label={t.logistics} items={logistics} />
        </Section>
      ) : null}
      {afterSales ? (
        <Section level={headingLevel} heading={t.afterSales}>
          <Steps aria-label={t.afterSales} orientation="vertical" items={afterSales.steps} current={afterSales.current} />
        </Section>
      ) : null}
      {info?.length ? (
        <Section level={headingLevel} heading={t.info}>
          <dl className="ui-order-detail__info">
            {info.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </Section>
      ) : null}
      {actions ? <div className="ui-order-detail__actions">{actions}</div> : null}
    </div>
  );
}

function Section({ heading, level, children }: { heading: string; level: 2 | 3; children: ReactNode }) {
  const id = useId();
  const Heading = `h${level}` as const;
  return (
    <section aria-labelledby={id} className="ui-order-detail__section">
      <Heading id={id} className="ui-order-detail__title">
        {heading}
      </Heading>
      {children}
    </section>
  );
}
