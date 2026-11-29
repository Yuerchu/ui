"use client";

import type { ReactNode, Ref } from "react";
import { useContext } from "react";
import type {
  ButtonProps as AriaButtonProps,
  DatePickerProps as AriaDatePickerProps,
  DateValue,
  ValidationResult,
} from "react-aria-components";
import {
  Button as AriaButton,
  ButtonContext,
  DatePickerStateContext,
  DateInput as AriaDateInput,
  DatePicker as AriaDatePicker,
  DateSegment,
  Dialog as AriaDialog,
  Group,
} from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { withUiClass } from "../../lib/class-name";
import { announce } from "../../lib/announce";
import { CalendarIcon, XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import type { CalendarHoliday } from "../calendar/calendar";
import { Calendar } from "../calendar/calendar";
import "../date-field/date-field.css";
import { Description, FieldError, Label } from "../field/field";
import { Popover } from "../popover/popover";
import "../text-field/text-field.css";
import { datePickerStrings } from "./date-picker.strings";
import "./date-picker.css";

/**
 * 结合分段输入框与弹出月历的单日选择器，支持直接键入日期或点选月历。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface DatePickerProps<T extends DateValue> extends Omit<AriaDatePickerProps<T>, "children"> {
  /** 可见标签；需要隐藏可见标签时请传入 `aria-label`。 */
  label?: ReactNode;
  /** 输入框下方的辅助说明文字。 */
  description?: ReactNode;
  /** 校验失败时显示的错误信息。 */
  errorMessage?: string | ((validation: ValidationResult) => string);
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
   * 是否在弹出月历底部显示“今天”按钮。
   * @default false
   */
  showToday?: boolean;
  /** 是否在月历中显示农历和节气（透传至 `Calendar`）。 */
  showLunar?: boolean;
  /** 法定节假日与调休安排（透传至 `Calendar`）。 */
  holidays?: CalendarHoliday[];
  /** 指向根元素。 */
  ref?: Ref<HTMLDivElement>;
}

/**
 * 日期选择器，基于 React Aria `DatePicker` 封装。内部组合了分段日期输入框与弹出式 `Calendar`，选中日期后弹层自动收起并将焦点归还触发按钮。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, isDateUnavailable, granularity, isRequired, isDisabled, isReadOnly, name
 */
export function DatePicker<T extends DateValue>({
  label,
  description,
  errorMessage,
  size = "md",
  isClearable = false,
  showToday = false,
  showLunar,
  holidays,
  className,
  ...props
}: DatePickerProps<T>) {
  return (
    <AriaDatePicker {...props} className={withUiClass("ui-text-field ui-date-picker", className)} data-size={size}>
      {label ? <Label>{label}</Label> : null}
      <Group className="ui-input ui-date-picker__group">
        <AriaDateInput className="ui-date-input ui-date-picker__input">
          {(segment) => <DateSegment segment={segment} className="ui-date-input__segment" />}
        </AriaDateInput>
        {isClearable && !props.isDisabled && !props.isReadOnly ? <DatePickerClear /> : null}
        <AriaButton className="ui-date-picker__button">
          <CalendarIcon />
        </AriaButton>
      </Group>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Popover className="ui-date-picker__popover" placement="bottom start">
        <AriaDialog>
          <Calendar showToday={showToday} showLunar={showLunar} holidays={holidays} />
        </AriaDialog>
      </Popover>
    </AriaDatePicker>
  );
}

function DatePickerClear() {
  const t = useStrings(datePickerStrings);
  const state = useContext(DatePickerStateContext);
  if (!state?.value) return null;
  return (
    // 换掉 DatePicker 给月历按钮准备的 ButtonContext，并像 SearchField 的清除按钮一样不进 Tab 顺序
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
