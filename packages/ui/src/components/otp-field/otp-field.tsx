"use client";

import type { CSSProperties, ReactNode, Ref, SyntheticEvent } from "react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { TextFieldProps as AriaTextFieldProps, ValidationResult } from "react-aria-components";
import { Input as AriaInput, TextField as AriaTextField } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { withUiClass } from "../../lib/class-name";
import { Description, FieldError, Label } from "../field/field";
import { otpFieldStrings } from "./otp-field.strings";
import "./otp-field.css";

/**
 * 用于输入短信、邮箱或两步验证的一次性验证码，基于单个原生输入框实现，支持系统自动填充与整段粘贴。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface OTPFieldProps
  extends Omit<AriaTextFieldProps, "children" | "type" | "autoComplete" | "inputMode" | "pattern" | "maxLength" | "minLength"> {
  /** 可见标签，如“验证码”。若不显示可见标签，需传入 `aria-label`。 */
  label?: ReactNode;
  /** 输入框下方的说明文字，如“已发送至 138****0000”，读屏会在聚焦时一并读出。 */
  description?: ReactNode;
  /** 校验失败时显示的错误信息，可传入固定文案或根据校验结果动态返回。 */
  errorMessage?: string | ((validation: ValidationResult) => string);
  /**
   * 验证码位数，决定分格数量；未填满时提交会触发 `tooShort` 校验。
   * @default 6
   */
  length?: number;
  /**
   * 允许的字符集：`digits` 弹出数字键盘；`alphanumeric` 允许字母和数字并统一转为大写。粘贴时会自动过滤空格、横线等分隔符（如“123 456”“123-456”）。
   * @default "digits"
   */
  charset?: "digits" | "alphanumeric";
  /** 分组显示间隔位数，如设为 3 时 6 位验证码显示为“123 456”，仅影响视觉展示，不影响粘贴与自动填充。 */
  groupSize?: number;
  /**
   * 控件尺寸，决定分格大小与数字字号。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 所有分格均被填满时触发（仅在用户输入或粘贴引起值变化时调用），常用于自动提交。 */
  onComplete?: (code: string) => void;
  /** 指向底层 `input` 元素的引用。 */
  ref?: Ref<HTMLInputElement>;
}

const CHARSETS = {
  digits: { strip: /\D/g, inputMode: "numeric" },
  alphanumeric: { strip: /[^0-9a-z]/gi, inputMode: "text" },
} as const;

/**
 * 一次性验证码输入框，底层采用单个配置 `autocomplete="one-time-code"` 的原生 `input` 以兼容系统自动填充、粘贴与读屏播报。
 *
 * @promote value, defaultValue, onChange, isRequired, isInvalid, isDisabled, isReadOnly, validate, name, autoFocus
 */
export function OTPField({
  label,
  description,
  errorMessage,
  length = 6,
  charset = "digits",
  groupSize,
  size = "md",
  onComplete,
  ref,
  className,
  onChange,
  ...props
}: OTPFieldProps) {
  const t = useStrings(otpFieldStrings);
  const hintId = useId();
  const rule = CHARSETS[charset];
  const [uncontrolledValue, setUncontrolledValue] = useState(props.defaultValue ?? "");
  const value = props.value ?? uncontrolledValue;
  const [selection, setSelection] = useState<[number, number] | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const readSelection = (el: HTMLInputElement) =>
    setSelection([el.selectionStart ?? el.value.length, el.selectionEnd ?? el.value.length]);

  // 过滤后的值由 React 写回 input，这时不会触发 select 事件，光标位置要在这里重新读
  useLayoutEffect(() => {
    const el = inputRef.current;
    if (el && document.activeElement === el) readSelection(el);
  }, [value]);

  const setRefs = (el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (typeof ref === "function") return ref(el);
    if (ref) ref.current = el;
  };

  const trackSelection = (e: SyntheticEvent<HTMLInputElement>) => readSelection(e.currentTarget);

  const clean = (raw: string) => raw.replace(rule.strip, "").toUpperCase().slice(0, length);

  // 格子的高亮：有选区时高亮选中的格子，否则高亮光标所在的格子（填满时停在最后一格）
  const [start, end] = selection ?? [-1, -1];
  const isActive = (i: number) =>
    selection !== null && (start === end ? i === Math.min(start, length - 1) : i >= start && i < end);

  return (
    <AriaTextField
      {...props}
      value={value}
      onChange={(raw) => {
        const next = clean(raw);
        setUncontrolledValue(next);
        onChange?.(next);
        if (next.length === length && next !== value) onComplete?.(next);
      }}
      minLength={length}
      aria-describedby={[props["aria-describedby"], hintId].filter(Boolean).join(" ")}
      className={withUiClass("ui-otp-field", className)}
      data-size={size}
    >
      {label ? <Label>{label}</Label> : null}
      <div
        className="ui-otp-field__control"
        // 组和组之间多一段空隙：宽度要把它们算进去
        style={{ "--ui-otp-length": length, "--ui-otp-breaks": groupSize ? Math.ceil(length / groupSize) - 1 : 0 } as CSSProperties}
      >
        <div className="ui-otp-field__cells" aria-hidden="true">
          {Array.from({ length }, (_, i) => (
            <div
              key={i}
              className="ui-otp-field__cell"
              data-filled={i < value.length || undefined}
              data-group-start={(groupSize && i > 0 && i % groupSize === 0) || undefined}
              data-active={isActive(i) || undefined}
            >
              {value[i] ?? null}
            </div>
          ))}
        </div>
        {/* 不用带样式的 Input：这里的 input 是透明的，边框和光晕画在格子上 */}
        <AriaInput
          ref={setRefs}
          className="ui-otp-field__input"
          autoComplete="one-time-code"
          inputMode={rule.inputMode}
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize={charset === "alphanumeric" ? "characters" : "off"}
          onFocus={trackSelection}
          onSelect={trackSelection}
          onBlur={() => setSelection(null)}
        />
      </div>
      <span id={hintId} className="ui-otp-field__hint">
        {t[charset]({ length })}
      </span>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </AriaTextField>
  );
}
