"use client";

import { useId, useState } from "react";
import { useNumberFormatter, VisuallyHidden } from "react-aria";
import { Label, Radio as AriaRadio, RadioGroup as AriaRadioGroup } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { Button } from "../button/button";
import { NumberField } from "../number-field/number-field";
import { buyPanelStrings } from "./buy-panel.strings";
import "./buy-panel.css";

/**
 * 商品详情页的规格选购与下单面板，整合价格展示、多维 SKU 组合校验、库存与限购数量控制，以及加入购物车与立即购买操作。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface BuyOptionGroup {
  /** 规格名称，例如“外观颜色”。 */
  name: string;
  /** 该规格下的可选值列表。 */
  values: readonly { id: string; label: string; image?: string }[];
}

export interface BuySku {
  /** 当前 SKU 对应的规格映射，键为规格名称，值为选项 id。 */
  options: Readonly<Record<string, string>>;
  /** 当前售价。 */
  price: number;
  /** 原价，展示为删除线价格。 */
  originalPrice?: number;
  /** 可售库存数量。 */
  stock: number;
}

export interface BuyPanelProps {
  /** 规格分组列表，按展示顺序排列。 */
  options: readonly BuyOptionGroup[];
  /** 全部 SKU 列表；未列出的规格组合视为不存在。 */
  skus: readonly BuySku[];
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
  /** 默认选中的规格值映射，键为规格名称，值为选项 id。 */
  defaultSelected?: Readonly<Record<string, string>>;
  /** 每人限购件数。 */
  limit?: number;
  /** 运费金额；传入 0 时显示“包邮”。 */
  shipping?: number;
  /**
   * 低库存提醒阈值；库存不超过该值时显示“仅剩 N 件”。
   * @default 5
   */
  lowStockThreshold?: number;
  /** 加入购物车回调；返回 Promise 时按钮进入等待状态。 */
  onAddToCart?: (sku: BuySku, quantity: number) => void | Promise<void>;
  /** 立即购买回调；返回 Promise 时按钮进入等待状态。 */
  onBuyNow?: (sku: BuySku, quantity: number) => void | Promise<void>;
  /** 自定义根元素类名。 */
  className?: string;
}

const matches = (sku: BuySku, selected: Readonly<Record<string, string>>) => Object.entries(selected).every(([name, id]) => sku.options[name] === id);

/**
 * 商品购买面板。每个规格组渲染为单选列表，无货组合自动禁用并向读屏标明“无货”；
 * 规格未选全或所选规格缺货时，购买按钮禁用并在上方展示关联原因。
 */
export function BuyPanel({ options, skus, currency = "CNY", defaultSelected, limit, shipping, lowStockThreshold = 5, onAddToCart, onBuyNow, className }: BuyPanelProps) {
  const t = useStrings(buyPanelStrings);
  const money = useNumberFormatter({ style: "currency", currency });
  const count = useNumberFormatter();
  const reasonId = useId();
  const [selected, setSelected] = useState<Record<string, string>>({ ...defaultSelected });
  const [quantity, setQuantity] = useState(1);
  const [pending, setPending] = useState<"cart" | "buy" | null>(null);
  const complete = options.every((group) => selected[group.name] !== undefined);
  const sku = complete ? skus.find((s) => matches(s, selected)) : undefined;
  const inStock = !!sku && sku.stock > 0;
  const max = sku ? Math.max(1, Math.min(sku.stock, limit ?? Infinity)) : limit;
  const prices = skus.map((s) => s.price);
  const missing = options.filter((group) => selected[group.name] === undefined).map((group) => group.name);
  const reason = !complete ? t.choose({ names: missing.join("、") }) : !inStock ? t.outOfStock : null;
  // 一个值能不能选：和其他规格已选的值组合起来，有没有有货的 SKU
  const available = (name: string, id: string) => {
    const others = Object.fromEntries(Object.entries(selected).filter(([key]) => key !== name));
    return skus.some((s) => s.stock > 0 && s.options[name] === id && matches(s, others));
  };
  const run = async (kind: "cart" | "buy") => {
    if (!sku || !inStock || pending) return;
    setPending(kind);
    try {
      await (kind === "cart" ? onAddToCart : onBuyNow)?.(sku, quantity);
    } finally {
      setPending(null);
    }
  };
  return (
    <div className={className ? `ui-buy-panel ${className}` : "ui-buy-panel"}>
      <p className="ui-buy-panel__price">
        <VisuallyHidden elementType="span">{t.price} </VisuallyHidden>
        <span className="ui-buy-panel__amount">{money.format(sku?.price ?? Math.min(...prices))}</span>
        {!sku && new Set(prices).size > 1 ? <span className="ui-buy-panel__from">{t.from}</span> : null}
        {sku?.originalPrice !== undefined ? (
          <s className="ui-buy-panel__original">
            <VisuallyHidden elementType="span">{t.original} </VisuallyHidden>
            {money.format(sku.originalPrice)}
          </s>
        ) : null}
      </p>
      {options.map((group) => (
        <AriaRadioGroup
          key={group.name}
          className="ui-buy-panel__group"
          orientation="horizontal"
          value={selected[group.name] ?? null}
          onChange={(id) => {
            setSelected((current) => ({ ...current, [group.name]: id }));
            setQuantity(1);
          }}
        >
          <Label className="ui-buy-panel__label">{group.name}</Label>
          <div className="ui-buy-panel__chips">
            {group.values.map((value) => {
              const ok = available(group.name, value.id);
              return (
                <AriaRadio key={value.id} value={value.id} isDisabled={!ok} className="ui-buy-panel__chip">
                  {value.image ? <img src={value.image} alt="" /> : null}
                  {value.label}
                  {ok ? null : <VisuallyHidden elementType="span">，{t.unavailable}</VisuallyHidden>}
                </AriaRadio>
              );
            })}
          </div>
        </AriaRadioGroup>
      ))}
      <div className="ui-buy-panel__quantity">
        <NumberField label={t.quantity} size="sm" minValue={1} maxValue={max} value={quantity} onChange={(v) => setQuantity(Number.isNaN(v) ? 1 : v)} isDisabled={!inStock} />
        <p className="ui-buy-panel__facts">
          {sku ? <span data-low={sku.stock > 0 && sku.stock <= lowStockThreshold || undefined}>{sku.stock > 0 && sku.stock <= lowStockThreshold ? t.lowStock({ count: count.format(sku.stock) }) : sku.stock > 0 ? t.stock({ count: count.format(sku.stock) }) : null}</span> : null}
          {limit !== undefined ? <span>{t.limit({ count: count.format(limit) })}</span> : null}
          {shipping !== undefined ? <span>{t.shipping} {shipping === 0 ? t.freeShipping : money.format(shipping)}</span> : null}
        </p>
      </div>
      {reason ? (
        <p id={reasonId} className="ui-buy-panel__reason">
          {reason}
        </p>
      ) : null}
      <div className="ui-buy-panel__actions">
        <Button variant="secondary" size="lg" isDisabled={!inStock} isPending={pending === "cart"} aria-describedby={reason ? reasonId : undefined} onPress={() => run("cart")}>
          {t.addToCart}
        </Button>
        <Button size="lg" isDisabled={!inStock} isPending={pending === "buy"} aria-describedby={reason ? reasonId : undefined} onPress={() => run("buy")}>
          {t.buyNow}
        </Button>
      </div>
    </div>
  );
}
