"use client";

import type { ReactNode, Ref } from "react";
import { useId } from "react";
import {
  ColorArea,
  ColorField,
  ColorPicker as AriaColorPicker,
  ColorSlider,
  ColorSwatch,
  ColorSwatchPicker,
  ColorSwatchPickerItem,
  ColorThumb,
  SliderTrack,
} from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { FieldError, Label } from "../field/field";
import { Input } from "../text-field/text-field";
import { colorPickerStrings } from "./color-picker.strings";
import "./color-picker.css";

/**
 * 联动预设色板、饱和度与亮度二维色域、色相滑块和十六进制输入，用于编辑用户自定义的内容颜色。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface ColorPreset {
  /** React Aria 支持的颜色字符串，例如 `#2563eb`。 */
  value: string;
  /** 颜色名称，例如“海蓝”；未传入时由 React Aria 自动生成颜色描述。 */
  label?: string;
}

export interface ColorPickerProps {
  /** 整组的可见标签；未传入时使用默认无障碍名称“颜色”（英文界面为“Color”）。 */
  label?: ReactNode;
  /** 隐藏可见标签时的无障碍名称。 */
  "aria-label"?: string;
  /** 当前颜色（受控模式），例如 `#2563eb`。 */
  value?: string;
  /**
   * 初始默认颜色（非受控模式）。
   * @default "#000000"
   */
  defaultValue?: string;
  /** 选色或提交有效十六进制输入时的回调，返回 `#RRGGBB` 格式颜色值。 */
  onChange?: (value: string) => void;
  /** 快捷预设色板列表，注意保持颜色值不重复。 */
  presets?: readonly ColorPreset[];
  /** 是否禁用色域、色相滑块、色板和十六进制输入。 */
  isDisabled?: boolean;
  /** 自定义根元素类名。 */
  className?: string;
  /** 指向整组根元素。 */
  ref?: Ref<HTMLDivElement>;
}

/** 取色器。React Aria 同步各控件的颜色，处理指针、触屏、键盘和无效 HEX 输入。 */
export function ColorPicker({
  label,
  "aria-label": ariaLabel,
  value,
  defaultValue = "#000000",
  onChange,
  presets = [],
  isDisabled,
  className,
  ref,
}: ColorPickerProps) {
  const t = useStrings(colorPickerStrings);
  const labelId = useId();
  return (
    <AriaColorPicker
      {...(value != null ? { value } : { defaultValue })}
      onChange={(next) => onChange?.(next.toString("hex"))}
    >
      <div ref={ref} role="group"
        {...(label ? { "aria-labelledby": labelId } : { "aria-label": ariaLabel ?? t.label })}
        className={className ? `ui-color-picker ${className}` : "ui-color-picker"}
        data-disabled={isDisabled || null}>
        {label ? <span className="ui-label" id={labelId}>{label}</span> : null}
        <ColorArea className="ui-color-picker__area" colorSpace="hsb" xChannel="saturation" yChannel="brightness"
          aria-label={t.area} isDisabled={isDisabled}>
          <ColorThumb className="ui-color-picker__thumb" />
        </ColorArea>
        <ColorSlider channel="hue" colorSpace="hsb" className="ui-color-picker__hue" isDisabled={isDisabled}>
          <Label>{t.hue}</Label>
          <SliderTrack className="ui-color-picker__track">
            <ColorThumb className="ui-color-picker__thumb" />
          </SliderTrack>
        </ColorSlider>
        <div className="ui-color-picker__value">
          <ColorSwatch className="ui-color-picker__preview" aria-label={t.preview} />
          <ColorField className="ui-text-field ui-color-picker__hex" isDisabled={isDisabled}>
            <Label>{t.hex}</Label>
            <div className="ui-text-field__control"><Input /></div>
            <FieldError />
          </ColorField>
        </div>
        {presets.length ? (
          <ColorSwatchPicker className="ui-color-picker__presets" aria-label={t.presets}>
            {presets.map((preset) => (
              <ColorSwatchPickerItem key={preset.value} color={preset.value} className="ui-color-picker__preset"
                {...(preset.label ? { "aria-label": preset.label } : {})} isDisabled={isDisabled}>
                <ColorSwatch className="ui-color-picker__swatch" />
              </ColorSwatchPickerItem>
            ))}
          </ColorSwatchPicker>
        ) : null}
      </div>
    </AriaColorPicker>
  );
}
