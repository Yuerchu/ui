"use client";

import type { ReactNode, Ref } from "react";
import { useState } from "react";
import { useStrings } from "../../lib/i18n";
import { ListBoxItem } from "../listbox/listbox";
import { NumberField } from "../number-field/number-field";
import { Select } from "../select/select";
import { unitFieldStrings } from "./unit-field.strings";
import "./unit-field.css";

/**
 * 支持单位切换的数值输入框，界面按所选单位展示与编辑，传入和传出的数值始终以基础单位计算。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface UnitDefinition {
  /** 单位唯一标识。 */
  id: string;
  /** 单位显示名称，如 `KiB`、`小时`。 */
  label: string;
  /** 换算系数，表示一个该单位相当于多少基础单位，必须为有限正数。 */
  factor: number;
}

export interface UnitFieldProps {
  /** 可选单位列表，至少包含一项，`id` 不能重复且 `factor` 必须为有限正数。 */
  units: readonly UnitDefinition[];
  /** 数字输入框的可见标签，如“文件大小”。 */
  label: ReactNode;
  /** 输入框下方的补充说明文字。 */
  description?: ReactNode;
  /** 当前数值（受控，以基础单位计），`null` 表示未填写。 */
  value?: number | null;
  /** 默认数值（非受控，以基础单位计），默认为空。 */
  defaultValue?: number | null;
  /** 数值变化时触发，参数以基础单位计，清空后返回 `null`；仅切换显示单位时不触发。 */
  onChange?: (value: number | null) => void;
  /** 当前选中的显示单位 `id`（受控）。 */
  unit?: string;
  /** 默认选中的显示单位 `id`，未传入时默认取 `units` 第一项。 */
  defaultUnit?: string;
  /** 切换显示单位时触发。 */
  onUnitChange?: (unit: string) => void;
  /** 最小值（以基础单位计）。 */
  minValue?: number;
  /** 最大值（以基础单位计）。 */
  maxValue?: number;
  /**
   * 方向键与步进按钮每次增减的基础单位数值。
   * @default 1
   */
  step?: number;
  /**
   * 控件尺寸，同时作用于内部的 NumberField 与 Select。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 是否为必填项。 */
  isRequired?: boolean;
  /** 是否同时禁用数字输入框与单位选择框。 */
  isDisabled?: boolean;
  /** 是否为只读状态（既不可修改数值，也不能切换单位）。 */
  isReadOnly?: boolean;
  /** 是否标记为校验失败状态。 */
  isInvalid?: boolean;
  /** 校验失败时显示的错误提示文案。 */
  errorMessage?: string;
  /** 附加到根元素的自定义类名。 */
  className?: string;
  /** 指向底层数字输入框元素的引用。 */
  ref?: Ref<HTMLInputElement>;
}

/** 带单位切换的数值输入框，内部组合 NumberField（按换算后的边界校验）与 Select（仅控制展示单位）。 */
export function UnitField({
  units,
  label,
  description,
  value,
  defaultValue = null,
  onChange,
  unit,
  defaultUnit,
  onUnitChange,
  minValue,
  maxValue,
  step = 1,
  size = "md",
  isRequired,
  isDisabled,
  isReadOnly,
  isInvalid,
  errorMessage,
  className,
  ref,
}: UnitFieldProps) {
  const t = useStrings(unitFieldStrings);
  const [ownValue, setOwnValue] = useState(defaultValue);
  const [ownUnit, setOwnUnit] = useState(defaultUnit ?? units[0]?.id ?? "");
  const base = value === null ? null : value ?? ownValue;
  const selected = units.find((item) => item.id === (unit ?? ownUnit)) ?? units[0];
  if (!selected || units.some((item) => !Number.isFinite(item.factor) || item.factor <= 0)) {
    throw new Error("UnitField requires units with finite, positive factors.");
  }
  if (new Set(units.map((item) => item.id)).size !== units.length) {
    throw new Error("UnitField unit ids must be unique.");
  }
  const invalid = isInvalid || (base != null && (
    (minValue != null && base < minValue) || (maxValue != null && base > maxValue)
  ));
  const below = base != null && minValue != null && base < minValue;
  const above = base != null && maxValue != null && base > maxValue;
  const error = errorMessage ?? (below ? t.tooSmall : above ? t.tooLarge : t.invalid);
  const bounds = {
    ...(minValue != null ? { minValue: minValue / selected.factor } : {}),
    ...(maxValue != null ? { maxValue: maxValue / selected.factor } : {}),
  };
  return (
    <div className={className ? `ui-unit-field ${className}` : "ui-unit-field"} data-size={size}>
      <NumberField
        ref={ref}
        label={label}
        description={description}
        value={base == null ? Number.NaN : base / selected.factor}
        onChange={(display) => {
          const next = Number.isNaN(display) ? null : display * selected.factor;
          setOwnValue(next);
          onChange?.(next);
        }}
        {...bounds}
        step={step / selected.factor}
        formatOptions={{ maximumFractionDigits: 12 }}
        size={size}
        isRequired={isRequired}
        isDisabled={isDisabled}
        isReadOnly={isReadOnly}
        isInvalid={invalid}
        errorMessage={invalid ? error : ""}
      />
      <Select
        label={t.unit}
        aria-label={typeof label === "string" ? t.unitFor({ label }) : t.unit}
        size={size}
        selectedKey={selected.id}
        onSelectionChange={(key) => {
          if (key === null) return;
          const next = String(key);
          setOwnUnit(next);
          onUnitChange?.(next);
        }}
        isDisabled={isDisabled || isReadOnly}
      >
        {units.map((item) => <ListBoxItem key={item.id} id={item.id}>{item.label}</ListBoxItem>)}
      </Select>
    </div>
  );
}
