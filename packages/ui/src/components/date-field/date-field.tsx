"use client";

import type { ReactNode, Ref } from "react";
import type {
  DateFieldProps as AriaDateFieldProps,
  DateInputProps as AriaDateInputProps,
  DateValue,
  TimeFieldProps as AriaTimeFieldProps,
  TimeValue,
  ValidationResult,
} from "react-aria-components";
import { DateField as AriaDateField, DateInput as AriaDateInput, DateSegment, TimeField as AriaTimeField } from "react-aria-components";
import { withUiClass } from "../../lib/class-name";
import { Description, FieldError, Label } from "../field/field";
import "../text-field/text-field.css";
import "./date-field.css";

/**
 * 按年 / 月 / 日或时 / 分分段输入日期与时间，支持键盘直接键入数字和方向键步进微调。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

interface SharedProps {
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
  /** 指向根元素。 */
  ref?: Ref<HTMLDivElement>;
}

export interface DateFieldProps<T extends DateValue> extends Omit<AriaDateFieldProps<T>, "children">, SharedProps {}

export interface TimeFieldProps<T extends TimeValue> extends Omit<AriaTimeFieldProps<T>, "children">, SharedProps {}

export interface DateInputProps extends Omit<AriaDateInputProps, "children"> {}

/**
 * 分段输入区域本体，用于自定义复合日期字段；常规场景请直接使用 `DateField` 或 `TimeField`。
 */
export function DateInput({ className, ...props }: DateInputProps) {
  return (
    <AriaDateInput {...props} className={withUiClass("ui-input ui-date-input", className)}>
      {(segment) => <DateSegment segment={segment} className="ui-date-input__segment" />}
    </AriaDateInput>
  );
}

/**
 * 日期输入框，基于 React Aria `DateField` 封装。分段顺序和分隔符随语言环境自动适配（`zh-CN` 下为“2026/11/12”），传入 `name` 后表单提交值为 ISO 字符串。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, granularity, isRequired, isDisabled, isReadOnly, name
 */
export function DateField<T extends DateValue>({ label, description, errorMessage, size = "md", className, ...props }: DateFieldProps<T>) {
  return (
    <AriaDateField {...props} className={withUiClass("ui-text-field ui-date-field", className)} data-size={size}>
      {label ? <Label>{label}</Label> : null}
      <DateInput />
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaDateField>
  );
}

/**
 * 时间输入框，基于 React Aria `TimeField` 封装。12 / 24 小时制跟随语言环境（可通过 `hourCycle` 覆盖），`granularity` 控制精确到小时、分钟或秒。
 *
 * @promote value, defaultValue, onChange, minValue, maxValue, granularity, hourCycle, isRequired, isDisabled, isReadOnly, name
 */
export function TimeField<T extends TimeValue>({ label, description, errorMessage, size = "md", className, ...props }: TimeFieldProps<T>) {
  return (
    <AriaTimeField {...props} className={withUiClass("ui-text-field ui-date-field", className)} data-size={size}>
      {label ? <Label>{label}</Label> : null}
      <DateInput />
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaTimeField>
  );
}
