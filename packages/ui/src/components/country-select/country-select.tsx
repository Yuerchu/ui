"use client";

import { useMemo, useState } from "react";
import { useCollator, useLocale } from "react-aria";
import type { Key } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { ComboBox } from "../combo-box/combo-box";
import { ListBoxItem, ListBoxSection } from "../listbox/listbox";
import { countrySelectStrings } from "./country-select.strings";
import "./country-select.css";

/**
 * 国家与地区选择器，基于浏览器原生国际化接口按当前语言显示与排序，并在名称后附带当地写法（如“德国 · Deutschland”），支持中英文、当地写法与 ISO 代码搜索。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

/** ISO 3166-1 两个字母的代码（去掉了已经废止的），加上常用的 XK */
const REGIONS =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(
    " ",
  );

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

interface Region {
  code: string;
  name: string;
  native?: string;
  /** 当地写法用的语言（lang 属性） */
  nativeLang?: string;
  suffix?: string;
  search: string;
}

function regionName(code: string, locale: string) {
  try {
    return new Intl.DisplayNames([locale], { type: "region", fallback: "none" }).of(code);
  } catch {
    return undefined;
  }
}

/** 这个地区最常用的语言（Intl.Locale 的 maximize 推出来，例如 und-DE → de-DE） */
function nativeLocale(code: string) {
  try {
    const language = new Intl.Locale(`und-${code}`).maximize().language;
    return language === "und" ? undefined : `${language}-${code}`;
  } catch {
    return undefined;
  }
}

/**
 * 国家与地区选择器，基于 `ComboBox` 封装并按当前语言规则排序；当地写法片段带有 `lang` 属性供读屏按对应语言朗读。
 *
 * @promote value, onChange, priority
 */
export function CountrySelect({ value: valueProp, defaultValue, onChange, regions, itemSuffix, priority = [], label: labelProp, "aria-label": ariaLabel, isDisabled, size = "md", className }: CountrySelectProps) {
  const t = useStrings(countrySelectStrings);
  const { locale } = useLocale();
  const collator = useCollator();
  const label = labelProp === undefined && !ariaLabel ? t.label : labelProp;
  const [own, setOwn] = useState<string | null>(defaultValue ?? null);
  const value = valueProp !== undefined ? valueProp : own;

  const all = useMemo(
    () =>
      (regions ?? REGIONS)
        .map((code): Region | null => {
          const name = regionName(code, locale);
          if (!name) return null;
          const nativeLang = nativeLocale(code);
          const native = nativeLang ? regionName(code, nativeLang) : undefined;
          const english = regionName(code, "en");
          const suffix = itemSuffix?.(code);
          return { code, name, native: native && native !== name ? native : undefined, nativeLang, suffix, search: [name, native, english, code, suffix].filter(Boolean).join(" ").toLowerCase() };
        })
        .filter((r): r is Region => r !== null)
        .sort((a, b) => collator.compare(a.name, b.name)),
    // itemSuffix 通常是内联函数，不放进依赖：区号不会随渲染变
    [regions, locale, collator],
  );

  // 传了 items 时 ComboBox 不自己筛选：输入值受控，按名称、英文名、当地写法、代码筛
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const q = input.trim().toLowerCase();
  const shown = typing && q ? all.filter((r) => r.search.includes(q)) : all;
  const top = priority.map((code) => shown.find((r) => r.code === code)).filter((r): r is Region => Boolean(r));
  const rest = top.length ? shown.filter((r) => !priority.includes(r.code)) : shown;
  const selectedName = all.find((r) => r.code === value)?.name ?? "";

  const item = (r: Region) => (
    <ListBoxItem key={r.code} id={r.code} textValue={r.name}>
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
    </ListBoxItem>
  );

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
