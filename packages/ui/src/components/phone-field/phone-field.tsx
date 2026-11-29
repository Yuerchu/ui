"use client";

import type { CountryCode } from "libphonenumber-js/min";
import { AsYouType, getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/min";
import { useId, useState } from "react";
import { useStrings } from "../../lib/i18n";
import { CountrySelect } from "../country-select/country-select";
import { TextField } from "../text-field/text-field";
import { phoneFieldStrings } from "./phone-field.strings";
import "./phone-field.css";

/**
 * 支持国家/地区区号选择与国际电话号码输入，输入时按对应国家习惯自动分段，失焦后校验号码有效性并输出 E.164 标准格式。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface PhoneValue {
  /** E.164 国际格式号码（如“+8613800138000”），尚未构成有效格式时为 `null`。 */
  e164: string | null;
  /** 国家或地区代码（两位 ISO 字母代码）。 */
  country: string;
  /** 号码长度与号段是否符合当前国家/地区规范。 */
  isValid: boolean;
}

export interface PhoneFieldProps {
  /** 当前电话号码（受控，E.164 国际格式，如“+8613800138000”）。 */
  value?: string | null;
  /** 默认电话号码（非受控，E.164 国际格式）。 */
  defaultValue?: string;
  /** 号码或所选国家/地区变化时触发。 */
  onChange?: (value: PhoneValue) => void;
  /**
   * 尚未解析出号码时默认选中的国家/地区代码。
   * @default "CN"
   */
  defaultCountry?: string;
  /** 置顶显示在国家列表最前方的国家/地区代码列表。 */
  priorityCountries?: string[];
  /**
   * 可见标签。
   * @default "手机号"（英文界面 "Phone number"）
   */
  label?: string;
  /** 输入框下方的补充说明文字。 */
  description?: string;
  /** 是否为必填项。 */
  isRequired?: boolean;
  /** 是否禁用输入与国家/地区选择。 */
  isDisabled?: boolean;
  /**
   * 控件尺寸。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 附加到根元素的自定义类名。 */
  className?: string;
}

const callingCode = (country: string) => (isSupportedCountry(country) ? `+${getCountryCallingCode(country as CountryCode)}` : undefined);

/** 号码按国家分组显示（不含区号）：号码完整时用本国写法（英国补上开头的 0：“020 7183 8750”），没输完时边输边分组 */
function formatNational(digits: string, country: string) {
  if (!isSupportedCountry(country)) return digits;
  const parsed = parsePhoneNumberFromString(digits, country as CountryCode);
  if (parsed?.isValid()) return parsed.formatNational();
  return new AsYouType(country as CountryCode).input(digits);
}

function describe(digits: string, country: string): PhoneValue {
  const parsed = digits && isSupportedCountry(country) ? parsePhoneNumberFromString(digits, country as CountryCode) : undefined;
  return { e164: parsed ? parsed.number : null, country, isValid: Boolean(parsed?.isValid()) };
}

/**
 * 国际电话号码输入框，左侧使用 CountrySelect 选择国家/地区并支持按区号（如“+86”）搜索，右侧使用 TextField 输入并展示对应区号前缀；
 * 支持自动过滤非数字、按国家习惯分段、粘贴带区号号码自动切换国家以及失焦校验。
 *
 * @promote value, onChange, defaultCountry
 */
export function PhoneField({
  value: valueProp,
  defaultValue,
  onChange,
  defaultCountry = "CN",
  priorityCountries,
  label: labelProp,
  description,
  isRequired,
  isDisabled,
  size = "md",
  className,
}: PhoneFieldProps) {
  const t = useStrings(phoneFieldStrings);
  const label = labelProp === undefined ? t.label : labelProp;
  const groupId = useId();
  const initial = parsePhoneNumberFromString(valueProp ?? defaultValue ?? "");
  const [country, setCountry] = useState<string>(initial?.country ?? defaultCountry);
  const [digits, setDigits] = useState(initial?.nationalNumber ?? "");
  const [touched, setTouched] = useState(false);

  // 受控：外面改了值（和这里算出来的不一样）时跟过去
  const [seen, setSeen] = useState(valueProp);
  if (valueProp !== undefined && valueProp !== seen) {
    setSeen(valueProp);
    const parsed = parsePhoneNumberFromString(valueProp ?? "");
    if (parsed?.number !== describe(digits, country).e164) {
      setCountry(parsed?.country ?? country);
      setDigits(parsed?.nationalNumber ?? "");
    }
  }

  const update = (nextDigits: string, nextCountry: string) => {
    setDigits(nextDigits);
    setCountry(nextCountry);
    onChange?.(describe(nextDigits, nextCountry));
  };

  const onInput = (text: string) => {
    const trimmed = text.trim();
    // 粘贴了带区号的号码：按国际格式解析，换到那个国家
    if (trimmed.startsWith("+")) {
      const parsed = parsePhoneNumberFromString(trimmed);
      if (parsed?.country) return update(parsed.nationalNumber, parsed.country);
    }
    update(trimmed.replace(/\D/g, ""), country);
  };

  const state = describe(digits, country);
  const invalid = touched && digits.length > 0 && !state.isValid;
  const missing = touched && isRequired && digits.length === 0;

  return (
    <div role="group" aria-labelledby={groupId} className={className ? `ui-phone-field ${className}` : "ui-phone-field"} data-size={size}>
      <span id={groupId} className="ui-label">
        {label}
      </span>
      <div className="ui-phone-field__row">
        <CountrySelect
          aria-label={t.country}
          size={size}
          value={country}
          onChange={(code) => update(digits, code)}
          itemSuffix={callingCode}
          priority={priorityCountries}
          isDisabled={isDisabled}
          className="ui-phone-field__country"
        />
        <TextField
          aria-label={t.number}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          size={size}
          prefix={callingCode(country)}
          value={formatNational(digits, country)}
          onChange={onInput}
          onBlur={() => setTouched(true)}
          isRequired={isRequired}
          isDisabled={isDisabled}
          isInvalid={invalid || missing}
          errorMessage={missing ? t.required : t.invalid}
          description={description}
          className="ui-phone-field__number"
        />
      </div>
    </div>
  );
}
