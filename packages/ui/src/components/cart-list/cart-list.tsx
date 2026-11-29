"use client";

import { useRef } from "react";
import { useNumberFormatter } from "react-aria";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { Link as AriaLink } from "react-aria-components";
import { NumberField } from "../number-field/number-field";
import { cartListStrings } from "./cart-list.strings";
import "./cart-list.css";

/**
 * 购物车商品列表，支持单选与全选、数量增减、删除条目及吸底合计结算，并将下架或无货等失效商品单独归类展示。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface CartLine {
  /** 商品条目唯一标识。 */
  id: string;
  /** 商品名称。 */
  name: string;
  /** 商品详情链接；传入后商品名称将渲染为可点击链接。 */
  href?: string;
  /** 商品缩略图地址，仅作视觉装饰。 */
  image?: string;
  /** 规格描述，例如“400mm / 预压 Z0”。 */
  spec?: string;
  /** 商品单价。 */
  price: number;
  /** 当前购买数量。 */
  quantity: number;
  /** 允许购买的最大数量（通常对应库存或限购上限）。 */
  maxQuantity?: number;
  /** 失效原因，例如“已下架”或“缺货”；传入后该商品将归入失效分组，不可勾选或修改数量。 */
  invalidReason?: string;
}

export interface CartListProps {
  /** 购物车商品列表；包含 `invalidReason` 的条目会自动排到末尾的失效分组。 */
  items: readonly CartLine[];
  /** 当前已勾选的商品 id 列表。 */
  selectedIds: readonly string[];
  /** 勾选状态变化时的回调（包含全选与取消全选）。 */
  onSelectionChange: (ids: string[]) => void;
  /** 修改商品数量时的回调。 */
  onQuantityChange?: (id: string, quantity: number) => void;
  /** 删除商品条目时的回调。 */
  onRemove?: (id: string) => void;
  /** 点击去结算时的回调，参数为已勾选的有效商品 id 列表。 */
  onCheckout?: (ids: string[]) => void;
  /**
   * 货币代码（ISO 4217）。
   * @default "CNY"
   */
  currency?: string;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 购物车列表。有效列表使用“购物车”命名，每行控件的读屏名称均包含商品名；
 * 失效条目单独归入“失效商品（N）”列表，删除条目后会播报操作结果并妥善转移焦点。
 */
export function CartList({ items, selectedIds, onSelectionChange, onQuantityChange, onRemove, onCheckout, currency = "CNY", className }: CartListProps) {
  const t = useStrings(cartListStrings);
  const money = useNumberFormatter({ style: "currency", currency });
  const count = useNumberFormatter();
  const valid = items.filter((item) => !item.invalidReason);
  const invalid = items.filter((item) => item.invalidReason);
  const selected = valid.filter((item) => selectedIds.includes(item.id));
  const pieces = selected.reduce((sum, item) => sum + item.quantity, 0);
  const total = selected.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const all = valid.length > 0 && selected.length === valid.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const remove = (item: CartLine) => {
    // 删除后这一行的按钮没了：焦点移到下一行（没有就上一行）的删除按钮，免得掉到页面开头
    const group = item.invalidReason ? invalid : valid;
    const index = group.indexOf(item);
    const next = group[index + 1] ?? group[index - 1];
    onRemove?.(item.id);
    announce(t.removed({ name: item.name }));
    requestAnimationFrame(() => {
      const root = rootRef.current;
      const target = next ? root?.querySelector<HTMLElement>(`[data-line="${CSS.escape(next.id)}"] .ui-cart-line__remove`) : null;
      (target ?? root?.querySelector<HTMLElement>("input"))?.focus();
    });
  };
  const row = (item: CartLine) => {
    const isInvalid = !!item.invalidReason;
    return (
      <li key={item.id} className="ui-cart-line" data-line={item.id} data-invalid={isInvalid || undefined}>
        <Checkbox
          aria-label={t.select({ name: item.name })}
          isSelected={!isInvalid && selectedIds.includes(item.id)}
          isDisabled={isInvalid}
          onChange={(on) => onSelectionChange(on ? [...selectedIds, item.id] : selectedIds.filter((id) => id !== item.id))}
        />
        <div className="ui-cart-line__media">{item.image ? <img src={item.image} alt="" /> : null}</div>
        <div className="ui-cart-line__info">
          <span className="ui-cart-line__name">{item.href ? <AriaLink href={item.href} className="ui-cart-line__link">{item.name}</AriaLink> : item.name}</span>
          {item.spec ? <span className="ui-cart-line__spec">{item.spec}</span> : null}
          {isInvalid ? (
            <span className="ui-cart-line__invalid">
              {t.invalid}：{item.invalidReason}
            </span>
          ) : (
            <span className="ui-cart-line__price">{money.format(item.price)}</span>
          )}
        </div>
        {isInvalid ? null : (
          <div className="ui-cart-line__quantity">
            <NumberField aria-label={t.quantity({ name: item.name })} size="sm" minValue={1} maxValue={item.maxQuantity} value={item.quantity}
              onChange={(value) => { if (!Number.isNaN(value)) onQuantityChange?.(item.id, value); }} />
            <span className="ui-cart-line__subtotal">{money.format(item.price * item.quantity)}</span>
          </div>
        )}
        {onRemove ? <Button variant="ghost" size="sm" icon={<XIcon />} aria-label={t.remove({ name: item.name })} onPress={() => remove(item)} className="ui-cart-line__remove" /> : null}
      </li>
    );
  };
  if (!items.length) return <p className={className ? `ui-cart-list__empty ${className}` : "ui-cart-list__empty"}>{t.empty}</p>;
  return (
    <div ref={rootRef} className={className ? `ui-cart-list ${className}` : "ui-cart-list"}>
      {valid.length ? (
        <div className="ui-cart-list__head">
          <Checkbox isSelected={all} isIndeterminate={!all && selected.length > 0} onChange={(on) => onSelectionChange(on ? valid.map((item) => item.id) : [])}>
            {t.selectAll}
          </Checkbox>
        </div>
      ) : null}
      {valid.length ? <ul aria-label={t.list} className="ui-cart-list__items">{valid.map(row)}</ul> : null}
      {invalid.length ? (
        <ul aria-label={t.invalidGroup({ count: count.format(invalid.length) })} className="ui-cart-list__items" data-invalid="">
          {invalid.map(row)}
        </ul>
      ) : null}
      <div className="ui-cart-list__footer">
        <span className="ui-cart-list__summary">{t.summary({ count: count.format(pieces) })}</span>
        <span className="ui-cart-list__total">
          {t.total} <strong>{money.format(total)}</strong>
        </span>
        <Button isDisabled={!selected.length} onPress={() => onCheckout?.(selected.map((item) => item.id))}>
          {t.checkout}
        </Button>
      </div>
    </div>
  );
}
