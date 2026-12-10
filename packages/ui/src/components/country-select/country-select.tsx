"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import type { Key } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import type { RegionItem, RegionPolicy } from "../../lib/regions";
import { renderRegionFlag, useRegions } from "../../lib/regions";
import { ComboBox } from "../combo-box/combo-box";
import { ListBoxItem, ListBoxSection } from "../listbox/listbox";
import { countrySelectStrings } from "./country-select.strings";
import "./country-select.css";

/**
 * 国家与地区选择器，基于浏览器原生国际化接口按当前语言显示与排序，并在名称后附带当地写法（如“德国 · Deutschland”），支持中英文、当地写法与 ISO 代码搜索，并内置与 `PhoneField` 共享的地区合规与矢量旗帜展示。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface CountrySelectProps {
  /** 当前选中的国家或地区（ISO 3166-1 两位字母代码，受控模式），例如 `"CN"`。 */
  value?: string | null;
  /** 初始选中的地区代码（非受控模式）。 */
  defaultValue?: string;
  /** 选中地区变化时的回调。 */
  onChange?: (code: string) => void;
  /** 限制可选的地区代码列表；未传入时展示全部地区。 */
  regions?: string[];
  /** 附加在每项名称后的文字并参与搜索，例如返回电话区号 `(code) => "+86"`。 */
  itemSuffix?: (code: string) => string | undefined;
  /** 需要置顶展示的常用地区代码（例如 `["CN", "US"]`），会单独归入“常用”分组。 */
  priority?: string[];
  /**
   * 国家/地区名称与旗帜合规展示策略：`cn-mainland` 按中国大陆合规惯例展示港澳台（“中国香港 / 中国澳门 / 中国台湾”）并留空 `TW`、`XK` 旗帜位；`standard` 按原生 CLDR 展示。
   * @default "cn-mainland"
   */
  regionPolicy?: RegionPolicy;
  /**
   * 是否在下拉选项前展示 3:2 矢量旗帜图标（基于 MIT 协议的 `country-flag-icons`）。
   * @default true
   */
  showFlag?: boolean;
  /** 自定义旗帜图标渲染函数，传入两位 ISO 地区代码；未传入时使用内置矢量旗帜。 */
  renderFlag?: (code: string) => ReactNode;
  /**
   * 可见标签；需要隐藏可见标签时请传入 `aria-label`。
   * @default "国家 / 地区"（英文界面 "Country or region"）
   */
  label?: string;
  /** 隐藏可见标签时的无障碍名称。 */
  "aria-label"?: string;
  /** 是否禁用选择器。 */
  isDisabled?: boolean;
  /**
   * 控件尺寸。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 国家与地区选择器，基于 `ComboBox` 封装并按当前语言规则排序；当地写法片段带有 `lang` 属性供读屏按对应语言朗读。
 *
 * @promote value, onChange, priority, regionPolicy, showFlag
 */
export function CountrySelect({
  value: valueProp,
  defaultValue,
  onChange,
  regions,
  itemSuffix,
  priority = [],
  regionPolicy = "cn-mainland",
  showFlag = true,
  renderFlag,
  label: labelProp,
  "aria-label": ariaLabel,
  isDisabled,
  size = "md",
  className,
}: CountrySelectProps) {
  const t = useStrings(countrySelectStrings);
  const label = labelProp === undefined && !ariaLabel ? t.label : labelProp;
  const [own, setOwn] = useState<string | null>(defaultValue ?? null);
  const value = valueProp !== undefined ? valueProp : own;

  const all = useRegions({ codes: regions, policy: regionPolicy, itemSuffix });

  // 传了 items 时 ComboBox 不自己筛选：输入值受控，按名称、英文名、当地写法、代码与别名筛
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const q = input.trim().toLowerCase();
  const shown = typing && q ? all.filter((r) => r.search.includes(q)) : all;
  const priorityUpper = priority.map((c) => c.toUpperCase());
  const top = priorityUpper.map((code) => shown.find((r) => r.code === code)).filter((r): r is RegionItem => Boolean(r));
  const rest = top.length ? shown.filter((r) => !priorityUpper.includes(r.code)) : shown;
  const selectedName = all.find((r) => r.code === value?.toUpperCase())?.name ?? "";

  const item = (r: RegionItem) => {
    const flagNode = showFlag ? renderRegionFlag(r.code, regionPolicy, "ui-country-select__flag", renderFlag) : null;
    return (
      <ListBoxItem key={r.code} id={r.code} textValue={r.name}>
        <span className="ui-country-select__option">
          {showFlag ? (
            <span className="ui-country-select__option-flag" data-empty-flag={flagNode === null ? "" : undefined}>
              {flagNode}
            </span>
          ) : null}
          <span className="ui-country-select__option-text">
            {r.name}
            {r.suffix ? <span className="ui-country-select__suffix">{r.suffix}</span> : null}
            {r.native ? (
              <span className="ui-country-select__native">
                {" · "}
                <span lang={r.nativeLang} dir="auto">
                  {r.native}
                </span>
              </span>
            ) : null}
          </span>
        </span>
      </ListBoxItem>
    );
  };

  return (
    <ComboBox
      label={label}
      aria-label={ariaLabel}
      size={size}
      isDisabled={isDisabled}
      selectedKey={value ?? null}
      // 上面已经按所有写法筛过，这里不再按名称筛一遍
      defaultFilter={() => true}
      inputValue={typing ? input : selectedName}
      onInputChange={(v) => {
        setInput(v);
        setTyping(true);
      }}
      onOpenChange={(open) => {
        if (!open) setTyping(false);
      }}
      onSelectionChange={(key: Key | null) => {
        setTyping(false);
        if (key === null || String(key) === value) return;
        setOwn(String(key));
        onChange?.(String(key));
      }}
      className={className ? `ui-country-select ${className}` : "ui-country-select"}
    >
      {top.length ? (
        <>
          <ListBoxSection header={t.common}>{top.map(item)}</ListBoxSection>
          <ListBoxSection header={t.all}>{rest.map(item)}</ListBoxSection>
        </>
      ) : (
        rest.map(item)
      )}
    </ComboBox>
  );
}
