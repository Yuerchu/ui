"use client";

import type { CalendarDate } from "@internationalized/date";
import { endOfMonth, getLocalTimeZone, startOfMonth, toCalendarDate, today } from "@internationalized/date";
import type { ReactNode, Ref } from "react";
import { useContext, useEffect, useState } from "react";
import type {
  ButtonProps as AriaButtonProps,
  DateRange,
  DateRangePickerProps as AriaDateRangePickerProps,
  DateValue,
  ValidationResult,
} from "react-aria-components";
import {
  Button as AriaButton,
  ButtonContext,
  DateFieldContext,
  DateRangePickerStateContext,
  DateInput as AriaDateInput,
  DateRangePicker as AriaDateRangePicker,
  DateSegment,
  Dialog as AriaDialog,
  Group,
  RangeCalendarContext,
  useLocale,
} from "react-aria-components";
import { pickStrings, useStrings } from "../../lib/i18n";
import { withUiClass } from "../../lib/class-name";
import { announce } from "../../lib/announce";
import { CalendarIcon, XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import type { CalendarHoliday, RangeCalendarProps } from "../calendar/calendar";
import { RangeCalendar } from "../calendar/calendar";
import { DateField } from "../date-field/date-field";
import "../date-field/date-field.css";
import "../date-picker/date-picker.css";
import { Description, FieldError, Label } from "../field/field";
import { Popover } from "../popover/popover";
import "../text-field/text-field.css";
import { dateRangePickerStrings } from "./date-range-picker.strings";
import "./date-range-picker.css";

/**
 * 结合起止分段输入框、快捷预设与弹出区间月历的日期区间选择器。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

/** 快捷选项配置，包含显示名称与基于当天计算区间的函数 */
export interface DateRangePreset {
  /** 按钮显示文字，例如“最近 7 天”。 */
  label: string;
  /** 接收本地时区的当天日期，返回对应的起止区间。 */
  range: (today: CalendarDate) => { start: CalendarDate; end: CalendarDate };
}

/** 生成默认快捷选项（今天、最近 7 天、最近 30 天、本月、上月），未传入 `locale` 时默认使用中文 */
export function defaultDateRangePresets(locale = "zh-CN"): DateRangePreset[] {
  const t = pickStrings(dateRangePickerStrings, locale);
  return [
    { label: t.today, range: (d) => ({ start: d, end: d }) },
    { label: t.last7, range: (d) => ({ start: d.subtract({ days: 6 }), end: d }) },
    { label: t.last30, range: (d) => ({ start: d.subtract({ days: 29 }), end: d }) },
    { label: t.thisMonth, range: (d) => ({ start: startOfMonth(d), end: endOfMonth(d) }) },
    {
      label: t.lastMonth,
      range: (d) => {
        const last = d.subtract({ months: 1 });
        return { start: startOfMonth(last), end: endOfMonth(last) };
      },
    },
  ];
}

export interface DateRangePickerProps<T extends DateValue> extends Omit<AriaDateRangePickerProps<T>, "children"> {
  /** 可见标签；需要隐藏可见标签时请传入 `aria-label`。 */
  label?: ReactNode;
  /** 输入框下方的辅助说明文字。 */
  description?: ReactNode;
  /** 校验失败时显示的错误信息。 */
  errorMessage?: string | ((validation: ValidationResult) => string);
  /**
   * 弹层中并排显示的月份数，跨月区间推荐设为 2（窄屏下自动上下排列）。
   * @default 1
   */
  visibleMonths?: 1 | 2;
  /**
   * 控件尺寸，与 `TextField` 保持一致。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * 有值时是否在日历按钮左侧显示清除按钮（不进入 `Tab` 键序）。
   * @default false
   */
  isClearable?: boolean;
  /**
   * 弹层左侧的快捷选项；传入 `true` 使用默认分组（今天、最近 7 天、最近 30 天、本月、上月），也可传入自定义数组，仅用于按天选择的区间。
   */
  presets?: boolean | DateRangePreset[];
  /** 是否在月历中显示农历和节气（透传至 `Calendar`）。 */
  showLunar?: boolean;
  /** 法定节假日与调休安排（透传至 `Calendar`）。 */
  holidays?: CalendarHoliday[];
  /** 指向根元素。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 日期区间选择器，基于 React Aria `DateRangePicker` 封装。包含开始与结束两组分段输入框（读屏名称分别带有“开始日期”和“结束日期”前缀），弹层内修改需点击“应用”后写回，点击“取消”或按 `Esc` 均不改变原值；传入 `startName` 和 `endName` 后表单会提交两个 ISO 字符串。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, allowsNonContiguousRanges, isRequired, isDisabled, startName, endName
 */
export function DateRangePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  visibleMonths = 1,
  size = "md",
  isClearable = false,
  presets,
  showLunar,
  holidays,
  className,
  ...props
}: DateRangePickerProps<T>) {
  const { locale } = useLocale();
  const presetList = presets === true ? defaultDateRangePresets(locale) : presets || [];
  return (
    <AriaDateRangePicker {...props} className={withUiClass("ui-text-field ui-date-picker ui-date-range-picker", className)} data-size={size}>
      {label ? <Label>{label}</Label> : null}
      <Group className="ui-input ui-date-picker__group">
        <AriaDateInput slot="start" className="ui-date-input ui-date-range-picker__input">
          {(segment) => <DateSegment segment={segment} className="ui-date-input__segment" />}
        </AriaDateInput>
        <span className="ui-date-range-picker__separator" aria-hidden="true">
          –
        </span>
        <AriaDateInput slot="end" className="ui-date-input ui-date-range-picker__input">
          {(segment) => <DateSegment segment={segment} className="ui-date-input__segment" />}
        </AriaDateInput>
        {isClearable && !props.isDisabled && !props.isReadOnly ? <DateRangePickerClear /> : null}
        <AriaButton className="ui-date-picker__button">
          <CalendarIcon />
        </AriaButton>
      </Group>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Popover className="ui-date-picker__popover" placement="bottom start">
        <AriaDialog className="ui-date-range-picker__dialog">
          <RangePanel
            presets={presetList}
            visibleMonths={visibleMonths}
            calendarProps={{
              minValue: props.minValue,
              maxValue: props.maxValue,
              isDateUnavailable: props.isDateUnavailable,
              allowsNonContiguousRanges: props.allowsNonContiguousRanges,
              firstDayOfWeek: props.firstDayOfWeek,
              showLunar,
              holidays,
            }}
          />
        </AriaDialog>
      </Popover>
    </AriaDateRangePicker>
  );
}

function DateRangePickerClear() {
  const t = useStrings(dateRangePickerStrings);
  const state = useContext(DateRangePickerStateContext);
  if (!state?.value?.start && !state?.value?.end) return null;
  return (
    // 换掉 DateRangePicker 给月历按钮准备的 ButtonContext，并像 SearchField 的清除按钮一样不进 Tab 顺序
    <ButtonContext.Provider value={{ excludeFromTabOrder: true } as AriaButtonProps}>
      <Button
        className="ui-date-picker__clear"
        variant="ghost"
        size="sm"
        icon={<XIcon />}
        aria-label={t.clear}
        onPress={() => {
          state.setValue(null);
          announce(t.cleared);
        }}
      />
    </ButtonContext.Provider>
  );
}

/**
 * 弹层里的内容：左边快捷选项，右边月历，下面一行是开始 / 结束日期（可以直接改）、选了多少天，和"取消""应用"。
 * 快捷选项、月历、下面的日期都只改"待定"的区间，点"应用"才写回输入框；"取消"、Esc、点外面都不改。
 * 月历不接 DateRangePicker 给它的上下文（那样一点就直接写回），用自己的待定值
 */
function RangePanel({
  presets,
  visibleMonths,
  calendarProps,
}: {
  presets: DateRangePreset[];
  visibleMonths: 1 | 2;
  calendarProps: Pick<RangeCalendarProps<DateValue>, "minValue" | "maxValue" | "isDateUnavailable" | "allowsNonContiguousRanges" | "firstDayOfWeek" | "showLunar" | "holidays">;
}) {
  const t = useStrings(dateRangePickerStrings);
  const state = useContext(DateRangePickerStateContext);
  const committed = state?.value?.start && state.value.end ? (state.value as DateRange) : null;
  const [pending, setPending] = useState<DateRange | null>(committed);
  // 每次打开从当前值开始（弹层关上时内容不一定卸载）。只在打开时同步，所以依赖里只有 isOpen
  const isOpen = state?.isOpen;
  useEffect(() => {
    if (isOpen) setPending(committed);
  }, [isOpen]);
  if (!state) return null;
  const days = pending ? toCalendarDate(pending.end).compare(toCalendarDate(pending.start)) + 1 : 0;
  // 改开始或结束日期：开始晚于结束时，自动同步另一端边界
  const setStart = (start: DateValue | null) => pending && start && setPending({ start, end: start.compare(pending.end) > 0 ? start : pending.end });
  const setEnd = (end: DateValue | null) => pending && end && setPending({ start: end.compare(pending.start) < 0 ? end : pending.start, end });
  return (
    <>
      {presets.length ? <PresetList presets={presets} value={pending} onSelect={setPending} /> : null}
      <div className="ui-date-range-picker__main">
        <RangeCalendarContext.Provider value={null}>
          {/* eslint-disable-next-line jsx-a11y/no-autofocus -- 打开弹层时焦点进月历，和 React Aria DateRangePicker 本来的行为一样（原来由它的上下文给，这里不接那个上下文） */}
          <RangeCalendar {...calendarProps} autoFocus visibleMonths={visibleMonths} value={pending} onChange={setPending} />
        </RangeCalendarContext.Provider>
        <footer className="ui-date-range-picker__footer">
          {/* 下面的日期框不接 DateRangePicker 给开始 / 结束输入框的上下文 */}
          <DateFieldContext.Provider value={null}>
            {pending ? (
              <div className="ui-date-range-picker__summary">
                <DateField aria-label={t.start} size="sm" value={pending.start} onChange={setStart} />
                <span className="ui-date-range-picker__separator" aria-hidden="true">
                  –
                </span>
                <DateField aria-label={t.end} size="sm" value={pending.end} onChange={setEnd} />
                <span className="ui-date-range-picker__days">{t.days({ days })}</span>
              </div>
            ) : (
              <span className="ui-date-range-picker__hint">{t.hint}</span>
            )}
          </DateFieldContext.Provider>
          <div className="ui-date-range-picker__actions">
            <Button slot={null} variant="secondary" size="sm" onPress={() => state.setOpen(false)}>
              {t.cancel}
            </Button>
            <Button
              slot={null}
              variant="primary"
              size="sm"
              isDisabled={!pending}
              onPress={() => {
                if (!pending) return;
                state.setDateRange(pending);
                state.setOpen(false);
              }}
            >
              {t.apply}
            </Button>
          </div>
        </footer>
      </div>
    </>
  );
}

/** 快捷选项：点了把待定区间设成那一项（月历跟着显示），点"应用"才生效；待定区间正好是某一项时，那一项标为选中 */
function PresetList({ presets, value, onSelect }: { presets: DateRangePreset[]; value: DateRange | null; onSelect: (range: DateRange) => void }) {
  const t = useStrings(dateRangePickerStrings);
  const now = today(getLocalTimeZone());
  return (
    <div className="ui-date-range-picker__presets" role="group" aria-label={t.presets}>
      {presets.map((preset) => {
        const range = preset.range(now);
        const isCurrent = Boolean(value && value.start.compare(range.start) === 0 && value.end.compare(range.end) === 0);
        return (
          <Button
            key={preset.label}
            // 不用 DateRangePicker 给月历按钮准备的上下文
            slot={null}
            variant="ghost"
            size="sm"
            className="ui-date-range-picker__preset"
            aria-pressed={isCurrent}
            onPress={() => onSelect(range)}
          >
            {preset.label}
          </Button>
        );
      })}
    </div>
  );
}
