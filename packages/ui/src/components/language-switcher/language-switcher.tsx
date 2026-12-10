"use client";

import { useLocale } from "react-aria";
import type { Key } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import type { RegionPolicy } from "../../lib/region-policy";
import { ListBoxItem } from "../listbox/listbox";
import { Select } from "../select/select";
import { languageSwitcherStrings, ZH_VARIANT_NATIVE } from "./language-switcher.strings";
import "./language-switcher.css";

/**
 * 界面语言选择器，按各语言自身写法与当前界面译名展示选项，选定后通过回调交由 `UIProvider` 切换语言。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface LanguageSwitcherProps {
  /** 可选语言列表（BCP 47 语言代码），例如 `["zh-CN", "en-US"]`。 */
  locales: string[];
  /** 当前选中的语言代码；未传入时默认读取 `UIProvider` 当前语言。 */
  value?: string;
  /** 切换语言时的回调，用于写回 `UIProvider` 的 `locale` 并持久化偏好。 */
  onChange?: (locale: string) => void;
  /**
   * 可见标签；需要隐藏可见标签时请传入 `aria-label`。
   * @default "语言"（英文界面 "Language"）
   */
  label?: string;
  /** 隐藏可见标签时的无障碍名称。 */
  "aria-label"?: string;
  /**
   * 中文多地区变体的合规展示策略：`cn-mainland` 展示为“简体中文”“繁體中文（中國台灣）”“繁體中文（中國香港）”等规范写法；`standard` 按浏览器原生 CLDR 展示。
   * @default "cn-mainland"
   */
  regionPolicy?: RegionPolicy;
  /**
   * 控件尺寸。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 自定义根元素类名。 */
  className?: string;
}

/** 语言的名字用哪个代码查：列表里同一种语言只有一个时只查语言（"中文"，不写"中文（中国）"），有几个时带上地区或文字 */
function nameKey(code: string, all: string[]) {
  const base = new Intl.Locale(code).language;
  return all.filter((c) => new Intl.Locale(c).language === base).length > 1 ? code : base;
}

function displayName(key: string, inLocale: string) {
  try {
    return new Intl.DisplayNames([inLocale], { type: "language", languageDisplay: "standard" }).of(key) ?? key;
  } catch {
    return key;
  }
}

function cnVariantKey(code: string): keyof typeof ZH_VARIANT_NATIVE | undefined {
  try {
    const parsed = new Intl.Locale(code);
    if (parsed.language !== "zh") return undefined;
    if (parsed.region && parsed.region in ZH_VARIANT_NATIVE) return parsed.region;
    if (parsed.script && parsed.script in ZH_VARIANT_NATIVE) return parsed.script;
    return undefined;
  } catch {
    return undefined;
  }
}

/**
 * 界面语言选择器，基于 `Select` 封装。每项均带有 `lang` 属性以保证读屏发音准确，与当前界面语言写法不同时会附加译名（如“English · 英语”）。
 *
 * @promote locales, value, onChange
 */
export function LanguageSwitcher({ locales, value, onChange, label: labelProp, "aria-label": ariaLabel, regionPolicy = "cn-mainland", size = "md", className }: LanguageSwitcherProps) {
  const t = useStrings(languageSwitcherStrings);
  const { locale: uiLocale } = useLocale();
  const current = value ?? uiLocale;
  const label = labelProp === undefined && !ariaLabel ? t.label : labelProp;
  const isZhUi = uiLocale.toLowerCase().startsWith("zh");
  const zhLocalNames: Record<string, string> = {
    CN: t.zhCN,
    TW: t.zhTW,
    HK: t.zhHK,
    MO: t.zhMO,
    SG: t.zhSG,
    Hans: t.zhHans,
    Hant: t.zhHant,
  };
  const items = locales.map((code) => {
    const key = nameKey(code, locales);
    if (regionPolicy === "cn-mainland" && key === code) {
      const variant = cnVariantKey(code);
      if (variant) {
        const native = ZH_VARIANT_NATIVE[variant]!;
        const local = isZhUi ? undefined : zhLocalNames[variant];
        return { code, native, local: local && local !== native ? local : undefined };
      }
    }
    const native = displayName(key, code);
    const local = displayName(key, uiLocale);
    return { code, native, local: local !== native ? local : undefined };
  });
  // 当前语言不在列表里时（例如 UIProvider 是 zh-TW，列表只有 zh-CN），选同一种语言的那一项
  const selected = locales.includes(current) ? current : locales.find((c) => new Intl.Locale(c).language === new Intl.Locale(current).language);
  return (
    <Select
      label={label}
      aria-label={ariaLabel}
      size={size}
      selectedKey={selected ?? null}
      onSelectionChange={(key: Key | null) => {
        if (key !== null && String(key) !== selected) onChange?.(String(key));
      }}
      className={className ? `ui-language-switcher ${className}` : "ui-language-switcher"}
    >
      {items.map((item) => (
        <ListBoxItem key={item.code} id={item.code} textValue={item.local ? `${item.native} ${item.local}` : item.native}>
          <span lang={item.code}>{item.native}</span>
          {item.local ? <span className="ui-language-switcher__local"> · {item.local}</span> : null}
        </ListBoxItem>
      ))}
    </Select>
  );
}
