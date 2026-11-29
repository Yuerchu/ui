"use client";

import type { ReactNode } from "react";
import { useId } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { Link as AriaLink } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { productCardStrings } from "./product-card.strings";
import "./product-card.css";

/**
 * 用于商城商品列表与搜索结果的商品卡片，展示主图、标题、售价与原价、优惠标签、销量、店铺及独立的快捷操作按钮。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface ProductCardProps {
  /** 商品名称，最多显示两行（未命名为 `title`，以避免与触发浏览器原生悬浮提示的 `title` 属性冲突）。 */
  name: string;
  /** 商品详情页链接；整张卡片均可点击跳转到该地址。 */
  href: string;
  /** 商品正方形缩略图地址，仅作视觉装饰。 */
  image?: string;
  /** 当前售价。 */
  price: number;
  /** 原价，展示为删除线价格。 */
  originalPrice?: number;
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
  /** 优惠标签列表，例如“官方验机”“顺丰包邮”。 */
  tags?: readonly string[];
  /** 累计销量，展示时按紧凑格式缩写。 */
  sold?: number;
  /** 店铺名称或一行补充信息。 */
  shop?: ReactNode;
  /** 是否已售罄；开启后主图上方覆盖“已售罄”标识，整体色调变柔和。 */
  isSoldOut?: boolean;
  /** 价格右侧的独立操作区，例如“加入购物车”图标按钮。 */
  action?: ReactNode;
  /**
   * 标题级别。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 商品展示卡片。外层使用 `<article>` 并以商品标题命名，键盘聚焦标题链接时焦点环显示在整张卡片外围；
 * 现价与删除线原价前分别附带仅读屏可见的“价格”和“原价”提示。
 */
export function ProductCard({ name, href, image, price, originalPrice, currency = "CNY", tags, sold, shop, isSoldOut = false, action, headingLevel = 3, className }: ProductCardProps) {
  const t = useStrings(productCardStrings);
  const money = useNumberFormatter({ style: "currency", currency });
  const compact = useNumberFormatter({ notation: "compact", maximumFractionDigits: 1 });
  const titleId = useId();
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={className ? `ui-product-card ${className}` : "ui-product-card"} aria-labelledby={titleId} data-sold-out={isSoldOut || undefined}>
      <div className="ui-product-card__media">
        {image ? <img src={image} alt="" loading="lazy" decoding="async" /> : null}
        {isSoldOut ? <span className="ui-product-card__sold-out"><span>{t.soldOut}</span></span> : null}
      </div>
      <div className="ui-product-card__body">
        <Heading className="ui-product-card__title">
          <AriaLink id={titleId} href={href} className="ui-product-card__link">
            {name}
          </AriaLink>
        </Heading>
        {tags?.length ? (
          <ul className="ui-product-card__tags">
            {tags.map((tag) => (
              <li key={tag}>{tag}</li>
            ))}
          </ul>
        ) : null}
        <div className="ui-product-card__bottom">
          <p className="ui-product-card__price">
            <VisuallyHidden elementType="span">{t.price} </VisuallyHidden>
            <span className="ui-product-card__amount">{money.format(price)}</span>
            {originalPrice !== undefined ? (
              <s className="ui-product-card__original">
                <VisuallyHidden elementType="span">{t.original} </VisuallyHidden>
                {money.format(originalPrice)}
              </s>
            ) : null}
          </p>
          {action ? <div className="ui-product-card__action">{action}</div> : null}
        </div>
        {sold !== undefined || shop ? (
          <p className="ui-product-card__meta">
            {sold !== undefined ? <span>{t.sold({ count: compact.format(sold) })}</span> : null}
            {shop ? <span>{shop}</span> : null}
          </p>
        ) : null}
      </div>
    </article>
  );
}
