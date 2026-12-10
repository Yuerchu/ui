"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "react-aria";
import type { Key } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import type { RegionPolicy } from "../../lib/region-policy";
import { ComboBox } from "../combo-box/combo-box";
import { ListBoxItem } from "../listbox/listbox";
import { timeZonePickerStrings } from "./time-zone-picker.strings";
import "./time-zone-picker.css";

/**
 * 时区选择器，展示 UTC 偏移量与本地化时区名称，支持按城市、时区名、缩写和偏移量检索并置顶当前本地时区。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface TimeZonePickerProps {
  /** 当前选中的 IANA 时区名称（受控模式），例如 `"Asia/Shanghai"`。 */
  value?: string | null;
  /** 初始选中的 IANA 时区名称（非受控模式）。 */
  defaultValue?: string;
  /** 选中时区变化时的回调。 */
  onChange?: (timeZone: string) => void;
  /**
   * 可见标签；需要隐藏可见标签时请传入 `aria-label`。
   * @default "时区"（英文界面 "Time zone"）
   */
  label?: string;
  /** 隐藏可见标签时的无障碍名称。 */
  "aria-label"?: string;
  /** 用于计算 UTC 偏移量（含夏令时）的参考时刻；未传入时使用当前时间，静态页面或测试建议传入固定值。 */
  at?: Date;
  /** 限定展示的 IANA 时区列表；未传入时列出浏览器支持的全部时区。 */
  timeZones?: string[];
  /**
   * 地区时区名称合规策略：`cn-mainland` 在非中文界面下将 `Asia/Taipei` 展示为 `Taipei Standard Time`；`standard` 按浏览器原生 CLDR 展示。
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

interface Zone {
  id: string;
  label: string;
  name: string;
  minutes: number;
  search: string;
  /** 是不是浏览器的时区。写在条目里：列表按条目缓存渲染结果，条目不变就不会重画 */
  current?: boolean;
}

/** "GMT+08:00" → 480；"GMT" → 0 */
function offsetMinutes(text: string) {
  const m = /([+-])(\d{1,2})(?::(\d{2}))?/.exec(text);
  if (!m) return 0;
  return (m[1] === "-" ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3] ?? 0));
}

function zoneName(id: string, at: Date, locale: string, style: "longOffset" | "longGeneric" | "short") {
  try {
    return new Intl.DateTimeFormat(locale, { timeZone: id, timeZoneName: style }).formatToParts(at).find((p) => p.type === "timeZoneName")?.value ?? "";
  } catch {
    return "";
  }
}

function allZones() {
  const list = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : [];
  return list.includes("UTC") ? list : [...list, "UTC"];
}

/**
 * 时区选择器，基于 `ComboBox` 封装。支持按城市、本地化时区名、缩写与偏移量检索，水合后自动将本地时区置顶并按偏移量和城市排序。
 *
 * @promote value, onChange, at
 */
export function TimeZonePicker({ value: valueProp, defaultValue, onChange, label: labelProp, "aria-label": ariaLabel, at, timeZones, regionPolicy = "cn-mainland", size = "md", className }: TimeZonePickerProps) {
  const t = useStrings(timeZonePickerStrings);
  const { locale } = useLocale();
  const label = labelProp === undefined && !ariaLabel ? t.label : labelProp;
  const [own, setOwn] = useState<string | null>(defaultValue ?? null);
  const value = valueProp !== undefined ? valueProp : own;
  const [local, setLocal] = useState<string | null>(null);
  useEffect(() => setLocal(Intl.DateTimeFormat().resolvedOptions().timeZone), []);
  const time = at?.getTime();

  const zones = useMemo(() => {
    const when = time === undefined ? new Date() : new Date(time);
    const isZh = locale.toLowerCase().startsWith("zh");
    return (timeZones ?? allZones()).map((id): Zone => {
      const offset = zoneName(id, when, "en-US", "longOffset");
      const minutes = offsetMinutes(offset);
      const sign = minutes < 0 ? "-" : "+";
      const hh = String(Math.floor(Math.abs(minutes) / 60)).padStart(2, "0");
      const mm = String(Math.abs(minutes) % 60).padStart(2, "0");
      const city = id === "UTC" ? "UTC" : (id.split("/").at(-1) ?? id).replaceAll("_", " ");
      const rawName = zoneName(id, when, locale, "longGeneric");
      const name = regionPolicy === "cn-mainland" && id === "Asia/Taipei" && !isZh ? t.taipeiStandardTime : rawName;
      const short = zoneName(id, when, "en-US", "short");
      const label = `(UTC${sign}${hh}:${mm}) ${city}`;
      const hours = `${sign}${Number(hh)}${mm === "00" ? "" : `:${mm}`}`;
      return {
        id,
        label,
        name,
        minutes,
        search: [label, id, city, name, rawName !== name ? rawName : "", short, `utc${hours}`, `gmt${hours}`, hours].filter(Boolean).join(" ").toLowerCase(),
      };
    });
  }, [timeZones, locale, time, regionPolicy, t.taipeiStandardTime]);

  const sorted = useMemo(
    () =>
      zones
        .map((z) => (z.id === local ? { ...z, current: true } : z))
        .sort((a, b) => Number(Boolean(b.current)) - Number(Boolean(a.current)) || a.minutes - b.minutes || a.label.localeCompare(b.label)),
    [zones, local],
  );
  // 传了 items 时 ComboBox 不自己筛选：输入值受控，按每一项的所有搜索词筛
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const selectedLabel = zones.find((z) => z.id === value)?.label ?? "";
  const q = input.trim().toLowerCase();
  const items = typing && q ? sorted.filter((z) => z.search.includes(q)) : sorted;

  return (
    <ComboBox
      label={label}
      aria-label={ariaLabel}
      size={size}
      items={items}
      selectedKey={value ?? null}
      inputValue={typing ? input : selectedLabel}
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
      className={className ? `ui-time-zone-picker ${className}` : "ui-time-zone-picker"}
    >
      {(z: Zone) => (
        <ListBoxItem id={z.id} textValue={z.label} description={z.current ? `${z.name}${t.sep}${t.current}` : z.name}>
          {z.label}
        </ListBoxItem>
      )}
    </ComboBox>
  );
}
