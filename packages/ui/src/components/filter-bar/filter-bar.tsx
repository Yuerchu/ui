"use client";

import type { CalendarDate } from "@internationalized/date";
import { parseDate } from "@internationalized/date";
import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import type { Key, RangeValue, Selection } from "react-aria-components";
import { Autocomplete, Input, Menu as AriaMenu, SearchField as AriaSearchField } from "react-aria-components";
import { useJoinList, useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { useCompositionFilter } from "../../lib/composition-filter";
import { ChevronDownIcon, SearchIcon } from "../../lib/icons";
import { Button } from "../button/button";
import type { DateRangePreset } from "../date-range-picker/date-range-picker";
import { DateRangePicker } from "../date-range-picker/date-range-picker";
import { Menu, MenuItem, MenuSection, MenuSeparator, MenuTrigger } from "../menu/menu";
import { Popover } from "../popover/popover";
import { filterBarStrings } from "./filter-bar.strings";
import "./filter-bar.css";

/**
 * 位于表格或列表上方的筛选工具栏，组合关键词搜索、条件菜单、日期区间、“清除筛选”按钮与实时结果统计。
 *
 * @packageDocumentation
 * @category 数据
 * @status 实验中
 */

export interface FilterBarProps {
  /**
   * 筛选组的无障碍名称，读屏进入时播报。
   * @default "筛选"（英文界面为“Filters”）
   */
  "aria-label"?: string;
  /** 筛选控件，例如 `SearchField`（`size="sm"`）、`FilterMenu` 与 `FilterDateRange`。 */
  children?: ReactNode;
  /** 当前是否存在已生效的筛选条件；为 `true` 时显示“清除筛选”按钮。 */
  isFiltered?: boolean;
  /** 点击“清除筛选”时触发，用于重置包括搜索词在内的全部筛选条件。 */
  onClearAll?: () => void;
  /** 右侧展示的结果统计文案（例如“12 条结果”），更新时会通过 `aria-live` 通知读屏。 */
  resultLabel?: ReactNode;
  /** 自定义根元素类名。 */
  className?: string;
}

/**
 * 筛选工具栏容器，以 `role="group"` 组织各筛选条件，按 `Tab` 在控件间切换，并在点击“清除筛选”后将焦点移回第一个条件。
 *
 * @promote isFiltered, onClearAll, resultLabel
 */
export function FilterBar({ "aria-label": ariaLabelProp, children, isFiltered = false, onClearAll, resultLabel, className }: FilterBarProps) {
  const t = useStrings(filterBarStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  const [group, setGroup] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setGroup} role="group" aria-label={ariaLabel} className={className ? `ui-filter-bar ${className}` : "ui-filter-bar"}>
      <div className="ui-filter-bar__filters">
        {children}
        {isFiltered && onClearAll ? (
          <Button
            variant="ghost"
            size="sm"
            onPress={() => {
              onClearAll();
              announce(t.cleared);
              // 按钮会消失：焦点回到第一个条件，不掉到页面开头
              group?.querySelector<HTMLElement>("input, button")?.focus();
            }}
          >
            {t.clearAll}
          </Button>
        ) : null}
      </div>
      {resultLabel !== undefined ? (
        <span className="ui-filter-bar__result" aria-live="polite">
          {resultLabel}
        </span>
      ) : null}
    </div>
  );
}

export interface FilterOption {
  /** 选项的值。 */
  id: Key;
  /** 显示的文字。 */
  label: string;
}

export interface FilterMenuProps {
  /** 条件名称，例如“状态”。 */
  label: string;
  /** 可选筛选项列表。 */
  options: FilterOption[];
  /**
   * 单选或多选模式；多选时点击后菜单保持打开，同条件内多个值之间为“或者”关系。
   * @default "multiple"
   */
  selectionMode?: "single" | "multiple";
  /** 当前选中的选项 key 集合（受控）。 */
  selectedKeys?: Iterable<Key>;
  /** 默认选中的选项 key 集合（非受控）。 */
  defaultSelectedKeys?: Iterable<Key>;
  /** 选中项变化时触发。 */
  onSelectionChange?: (keys: Set<Key>) => void;
  /**
   * 是否在菜单顶部展示搜索框（支持子串及拼音首字母过滤，输入法组字期间不触发过滤）；默认在选项超过 8 个时自动开启。
   */
  searchable?: boolean;
}

/** 生成按钮摘要：未选时仅显示条件名，1–2 项列出具体名称，更多项时显示已选数量 */
function summary(label: string, options: FilterOption[], selected: Set<Key>, t: (typeof filterBarStrings)["zh-CN"], join: (items: string[]) => string) {
  const names = options.filter((o) => selected.has(o.id)).map((o) => o.label);
  if (names.length === 0) return label;
  if (names.length <= 2) return t.summary({ label, names: join(names) });
  return t.count({ label, count: names.length });
}

/**
 * 下拉条件筛选按钮与菜单。按钮会展示条件名和当前已选值（如“状态：运行中、失败”），选中后切为强调样式并在菜单底部提供单独“清除”项。
 *
 * @promote label, options, selectedKeys, onSelectionChange
 */
export function FilterMenu({ label, options, selectionMode = "multiple", selectedKeys, defaultSelectedKeys, onSelectionChange, searchable = options.length > 8 }: FilterMenuProps) {
  const t = useStrings(filterBarStrings);
  const join = useJoinList();
  const [own, setOwn] = useState<Set<Key>>(() => new Set(defaultSelectedKeys));
  const selected = selectedKeys ? new Set(selectedKeys) : own;
  const update = (next: Set<Key>) => {
    if (!selectedKeys) setOwn(next);
    onSelectionChange?.(next);
  };
  const active = selected.size > 0;
  const { filter, inputProps } = useCompositionFilter();
  const items = (
    <>
        <MenuSection
          items={options}
          selectionMode={selectionMode}
          selectedKeys={selected}
          onSelectionChange={(keys: Selection) => update(keys === "all" ? new Set(options.map((o) => o.id)) : new Set(keys))}
          // 多选时选完一个不关闭，可以接着选
          shouldCloseOnSelect={selectionMode === "single"}
        >
          {(o) => <MenuItem id={o.id}>{o.label}</MenuItem>}
        </MenuSection>
        {active ? <MenuSeparator /> : null}
        {active ? (
          <MenuSection>
            <MenuItem id="__clear" onAction={() => update(new Set())}>
              {t.clear}
            </MenuItem>
          </MenuSection>
        ) : null}
    </>
  );
  const trigger = (
    <Button variant="secondary" size="sm" iconRight={<ChevronDownIcon />} className="ui-filter-menu" data-active={active || undefined}>
      {summary(label, options, selected, t, join)}
    </Button>
  );
  if (!searchable) {
    return (
      <MenuTrigger>
        {trigger}
        <Menu aria-label={label} placement="bottom start">
          {items}
        </Menu>
      </MenuTrigger>
    );
  }
  // 可以搜：焦点留在搜索框里，↑↓ 在选项间移动（React Aria Autocomplete，读屏通过 aria-activedescendant 读出当前项）
  return (
    <MenuTrigger>
      {trigger}
      <Popover placement="bottom start" className="ui-menu__popover ui-filter-menu__popover">
        <Autocomplete filter={(text, input, node) => node.key === "__clear" || filter(text, input)}>
          {/* eslint-disable-next-line jsx-a11y/no-autofocus -- 打开就是为了搜：焦点必须在搜索框里（菜单里的组合框模式） */}
          <AriaSearchField aria-label={t.search({ label })} autoFocus className="ui-filter-menu__search">
            <SearchIcon className="ui-filter-menu__search-icon" />
            <Input placeholder={t.searchPlaceholder} className="ui-filter-menu__search-input" {...inputProps} />
          </AriaSearchField>
          <AriaMenu aria-label={label} className="ui-menu ui-filter-menu__list" renderEmptyState={() => <div className="ui-filter-menu__empty">{t.noMatch}</div>}>
            {items}
          </AriaMenu>
        </Autocomplete>
      </Popover>
    </MenuTrigger>
  );
}

export interface FilterDateRangeProps {
  /** 条件名称，例如“时间”，同时显示在日期选择器前方并作为其无障碍名称。 */
  label: string;
  /** 选中的日期区间（受控），未选择时为 `null`。 */
  value?: RangeValue<CalendarDate> | null;
  /** 默认日期区间（非受控）。 */
  defaultValue?: RangeValue<CalendarDate> | null;
  /** 日期区间变化时触发，清除时传入 `null`。 */
  onChange?: (value: RangeValue<CalendarDate> | null) => void;
  /**
   * 是否在弹层左侧显示快捷选项，规则同 `DateRangePicker`。
   * @default true
   */
  presets?: boolean | DateRangePreset[];
  /** 可选的最早日期。 */
  minValue?: CalendarDate;
  /** 可选的最晚日期。 */
  maxValue?: CalendarDate;
}

/**
 * 日期区间筛选条件，将条件标签与紧凑型 `DateRangePicker` 组合在一起，选中后样式与 `FilterMenu` 保持一致。
 *
 * @promote label, value, onChange, presets
 */
export function FilterDateRange({ label, value: valueProp, defaultValue = null, onChange, presets = true, minValue, maxValue }: FilterDateRangeProps) {
  const [own, setOwn] = useState(defaultValue);
  const value = valueProp === undefined ? own : valueProp;
  return (
    <div className="ui-filter-date-range" data-active={value ? "" : undefined}>
      <span className="ui-filter-date-range__label" aria-hidden="true">
        {label}
      </span>
      <DateRangePicker<CalendarDate>
        aria-label={label}
        size="sm"
        value={value}
        onChange={(next) => {
          if (valueProp === undefined) setOwn(next);
          onChange?.(next);
        }}
        presets={presets}
        isClearable
        minValue={minValue}
        maxValue={maxValue}
      />
    </div>
  );
}

/** 地址栏筛选参数类型：`text` 为文本，`list` 为逗号分隔的字符串数组，`dateRange` 为“2026-11-01..2026-11-07”格式区间 */
export type FilterParamType = "text" | "list" | "dateRange";

type FilterParamValue<K extends FilterParamType> = K extends "text" ? string : K extends "list" ? string[] : RangeValue<CalendarDate> | null;

/** 按 schema 得到的条件值 */
export type FilterParams<S extends Record<string, FilterParamType>> = { [P in keyof S]: FilterParamValue<S[P]> };

const empty = (type: FilterParamType) => (type === "text" ? "" : type === "list" ? [] : null);

function parseParam(type: FilterParamType, raw: string | null) {
  if (raw == null || raw === "") return empty(type);
  if (type === "text") return raw;
  if (type === "list") return raw.split(",").filter(Boolean);
  const [start, end] = raw.split("..");
  try {
    return start && end ? { start: parseDate(start), end: parseDate(end) } : null;
  } catch {
    // 手改坏了的链接：当作没有这个条件
    return null;
  }
}

function formatParam(type: FilterParamType, value: unknown): string | null {
  if (type === "text") return (value as string) || null;
  if (type === "list") return (value as string[]).length ? (value as string[]).join(",") : null;
  const range = value as RangeValue<CalendarDate> | null;
  return range ? `${range.start.toString()}..${range.end.toString()}` : null;
}

/**
 * 把筛选条件同步到地址栏（查询参数），刷新、分享链接、前进后退都能还原。参数名就是 schema 的键：
 * `useFilterParams({ q: "text", status: "list", date: "dateRange" })` → `?q=main&status=失败,构建中&date=2026-11-01..2026-11-07`。
 *
 * - 第一次渲染是空值（服务端不知道地址栏），挂载后读出地址栏里的条件：水合不会对不上
 * - 改条件用 history.replaceState（不新增历史记录，不触发路由跳转），空的条件从地址栏去掉，别的参数保留
 * - 返回 [条件, 改其中几个, 全部清空]
 */
export function useFilterParams<S extends Record<string, FilterParamType>>(schema: S): [FilterParams<S>, (patch: Partial<FilterParams<S>>) => void, () => void] {
  // schema 每次渲染都是新对象：只看有哪些键（类型不会在使用中变）
  const keys = Object.keys(schema).join("\n");
  const blank = useCallback(() => Object.fromEntries(Object.entries(schema).map(([k, type]) => [k, empty(type)])) as FilterParams<S>, [keys]);
  const read = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return Object.fromEntries(Object.entries(schema).map(([k, type]) => [k, parseParam(type, params.get(k))])) as FilterParams<S>;
  }, [keys]);
  const [values, setValues] = useState<FilterParams<S>>(blank);

  useEffect(() => {
    setValues(read());
    // 前进后退：地址栏变了，条件跟着变
    const onPop = () => setValues(read());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [read]);

  const write = (next: FilterParams<S>) => {
    setValues(next);
    const url = new URL(window.location.href);
    for (const [k, type] of Object.entries(schema)) {
      const raw = formatParam(type, next[k]);
      if (raw == null) url.searchParams.delete(k);
      else url.searchParams.set(k, raw);
    }
    // 保留 history.state（Next.js 等路由器存在里面）
    window.history.replaceState(window.history.state, "", url);
  };
  return [values, (patch) => write({ ...values, ...patch }), () => write(blank())];
}

/**
 * 本地快速筛选匹配函数：将搜索词按空白拆分为多个关键词，要求每个关键词都不区分大小写地出现在至少一个字段中。
 * 例如输入“main 失败”可匹配分支为 `main` 且状态为“失败”的记录。
 */
export function matchesQuickFilter(fields: Array<string | number | null | undefined>, query: string): boolean {
  const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const haystack = fields.filter((f) => f != null).map((f) => String(f).toLocaleLowerCase());
  return words.every((w) => haystack.some((f) => f.includes(w)));
}
