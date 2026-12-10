"use client";

import type { CountryCode } from "libphonenumber-js/min";
import { AsYouType, getCountries, getCountryCallingCode, isSupportedCountry, parsePhoneNumberFromString } from "libphonenumber-js/min";
import type { ReactNode, Ref } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { mergeProps, mergeRefs, useFocusWithin, useHover } from "react-aria";
import type { Key } from "react-aria-components";
import { Autocomplete, Button as AriaButton, Dialog, DialogTrigger, Input, SearchField } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { ChevronDownIcon, SearchIcon } from "../../lib/icons";
import type { RegionItem, RegionPolicy } from "../../lib/regions";
import { renderRegionFlag, useRegions } from "../../lib/regions";
import { ListBox, ListBoxItem, ListBoxSection } from "../listbox/listbox";
import { Popover } from "../popover/popover";
import "../field/field.css";
import { phoneFieldStrings } from "./phone-field.strings";
import "./phone-field.css";

/**
 * 国际电话号码复合输入框，将国家/地区选择、区号前缀与号码输入无缝拼合在同一控件内。
 * 支持可配置的旗帜、文字或 ISO 代码展示、按名称与区号搜索国家/地区、按对应国家习惯自动分段、粘贴带区号自动切国、失焦校验 E.164 格式，以及可配置的地区合规展示策略。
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

export type PhoneCountryDisplay = "flag" | "text" | "both" | "code";

export type PhoneRegionPolicy = RegionPolicy;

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
   * 左侧国家/地区触发器与下拉项的展示形态：`flag` 仅显示 3:2 SVG 旗帜，`text` 仅显示地区名称，`both` 同时显示旗帜与名称，`code` 仅显示两位 ISO 代码（如 `CN`）。
   * @default "flag"
   */
  countryDisplay?: PhoneCountryDisplay;
  /**
   * 国家/地区名称与旗帜合规展示策略：`cn-mainland` 按中国大陆产品合规惯例规范港澳台名称（“中国香港 / 中国澳门 / 中国台湾”）并留空 `TW`、`XK` 旗帜位；`standard` 按浏览器原生 CLDR 展示。
   * @default "cn-mainland"
   */
  regionPolicy?: PhoneRegionPolicy;
  /** 自定义旗帜图标渲染函数，传入两位 ISO 国家/地区代码（如 `"CN"`）；未传入时使用内置 MIT 协议的 `country-flag-icons` 3:2 矢量旗帜。 */
  renderFlag?: (country: string) => ReactNode;
  /**
   * 可见标签。
   * @default "手机号"（英文界面 "Phone number"）
   */
  label?: string;
  /** 号码输入框占位文字。 */
  placeholder?: string;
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
  /** 指向根元素的引用。 */
  ref?: Ref<HTMLDivElement>;
}

const PHONE_COUNTRIES = getCountries();

const callingCode = (country: string) => (isSupportedCountry(country) ? `+${getCountryCallingCode(country as CountryCode)}` : "");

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
 * 三合一拼接式国际电话号码输入框，在同一外框内融合可搜索的国家/地区选择、区号前缀与自动分段号码输入；
 * 支持按中文、英文、当地写法、ISO 代码与区号搜索国家，粘贴带区号号码时自动切换对应国家。
 *
 * @promote value, onChange, defaultCountry, countryDisplay, regionPolicy
 */
export function PhoneField({
  value: valueProp,
  defaultValue,
  onChange,
  defaultCountry = "CN",
  priorityCountries = [],
  countryDisplay = "flag",
  regionPolicy = "cn-mainland",
  renderFlag,
  label: labelProp,
  placeholder,
  description,
  isRequired,
  isDisabled,
  size = "md",
  className,
  ref,
}: PhoneFieldProps) {
  const t = useStrings(phoneFieldStrings);
  const label = labelProp === undefined ? t.label : labelProp;
  const groupId = useId();
  const descId = useId();
  const errId = useId();
  const codeId = useId();

  const rootRef = useRef<HTMLDivElement>(null);
  const controlRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { hoverProps, isHovered } = useHover({ isDisabled });
  const [isFocusWithin, setFocusWithin] = useState(false);
  const { focusWithinProps } = useFocusWithin({ isDisabled, onFocusWithinChange: setFocusWithin });

  const initial = parsePhoneNumberFromString(valueProp ?? defaultValue ?? "");
  const [country, setCountry] = useState<string>(initial?.country ?? defaultCountry);
  const [digits, setDigits] = useState(initial?.nationalNumber ?? "");
  const [touched, setTouched] = useState(false);
  const [isOpen, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => searchInputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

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

  const regions = useRegions({ codes: PHONE_COUNTRIES, policy: regionPolicy, itemSuffix: callingCode });

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery ? regions.filter((r) => r.search.includes(normalizedQuery)) : regions;
  const prioritySet = new Set(priorityCountries.map((c) => c.toUpperCase()));
  const topRegions = priorityCountries
    .map((code) => filtered.find((r) => r.code === code.toUpperCase()))
    .filter((r): r is RegionItem => Boolean(r));
  const restRegions = topRegions.length ? filtered.filter((r) => !prioritySet.has(r.code)) : filtered;

  const selectedRegion = regions.find((r) => r.code === country.toUpperCase());
  const currentCalling = callingCode(country);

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

  const handleSelectCountry = (key: Key) => {
    const next = String(key);
    update(digits, next);
    setOpen(false);
    setQuery("");
    // 选完国家后顺手把焦点放回号码输入框，直接继续输入
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const state = describe(digits, country);
  const invalid = touched && digits.length > 0 && !state.isValid;
  const missing = touched && isRequired && digits.length === 0;
  const isInvalid = Boolean(invalid || missing);
  const errorText = missing ? t.required : invalid ? t.invalid : null;

  const showFlag = countryDisplay === "flag" || countryDisplay === "both";
  const showText = countryDisplay === "text" || countryDisplay === "both";
  const showCode = countryDisplay === "code";
  const getFlag = (code: string) => renderRegionFlag(code, regionPolicy, "ui-phone-field__flag", renderFlag);
  const triggerFlagNode = showFlag ? getFlag(country) : null;
  const triggerShowsCode = showCode || (countryDisplay === "flag" && triggerFlagNode === null);

  const describedBy = [currentCalling ? codeId : null, description ? descId : null, errorText ? errId : null].filter(Boolean).join(" ") || undefined;

  const renderItem = (r: RegionItem) => {
    const flagNode = showFlag ? getFlag(r.code) : null;
    return (
      <ListBoxItem key={r.code} id={r.code} textValue={`${r.name} ${r.suffix ?? ""}`}>
        <span className="ui-phone-field__option">
          {showFlag ? (
            <span className="ui-phone-field__option-flag" data-empty-flag={flagNode === null ? "" : undefined}>
              {flagNode}
            </span>
          ) : null}
          <span className="ui-phone-field__option-text">
            <span className="ui-phone-field__option-name">{r.name}</span>
            {r.native ? (
              <span className="ui-phone-field__option-native">
                {" · "}
                <span lang={r.nativeLang} dir="auto">
                  {r.native}
                </span>
              </span>
            ) : null}
          </span>
          {r.suffix ? <span className="ui-phone-field__option-code">{r.suffix}</span> : null}
        </span>
      </ListBoxItem>
    );
  };

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      role="group"
      aria-labelledby={groupId}
      aria-disabled={isDisabled || undefined}
      className={className ? `ui-phone-field ${className}` : "ui-phone-field"}
      data-size={size}
      data-country-display={countryDisplay}
      data-region-policy={regionPolicy}
      data-required={isRequired || undefined}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <span id={groupId} className="ui-label">
        {label}
      </span>
      <div
        {...mergeProps(hoverProps, focusWithinProps)}
        ref={controlRef}
        className="ui-phone-field__control"
        data-hovered={isHovered || undefined}
        data-focus-within={isFocusWithin || undefined}
        data-invalid={isInvalid || undefined}
        data-disabled={isDisabled || undefined}
        data-open={isOpen || undefined}
      >
        <DialogTrigger
          isOpen={isOpen}
          onOpenChange={(open) => {
            setOpen(open);
            if (!open) setQuery("");
          }}
        >
          <AriaButton
            className="ui-phone-field__country"
            isDisabled={isDisabled}
            aria-label={selectedRegion ? `${t.country}：${selectedRegion.name}` : t.country}
          >
            {triggerFlagNode ? <span className="ui-phone-field__trigger-flag">{triggerFlagNode}</span> : null}
            {triggerShowsCode ? <span className="ui-phone-field__trigger-code">{country.toUpperCase()}</span> : null}
            {showText ? <span className="ui-phone-field__trigger-name">{selectedRegion?.name ?? country}</span> : null}
            <ChevronDownIcon className="ui-phone-field__chevron" />
          </AriaButton>
          <Popover triggerRef={controlRef} placement="bottom start" className="ui-phone-field__popover">
            <Dialog aria-label={t.country} className="ui-phone-field__dialog">
              <Autocomplete inputValue={query} onInputChange={setQuery} filter={() => true}>
                <SearchField aria-label={t.search} className="ui-phone-field__search">
                  <span className="ui-phone-field__search-icon" aria-hidden="true">
                    <SearchIcon />
                  </span>
                  <Input ref={searchInputRef} className="ui-phone-field__search-input" placeholder={t.searchPlaceholder} />
                </SearchField>
                <ListBox
                  aria-label={t.country}
                  className="ui-phone-field__listbox"
                  selectionMode="single"
                  selectedKeys={new Set([country.toUpperCase()])}
                  onSelectionChange={(keys) => {
                    if (keys === "all") return;
                    const first = [...keys][0];
                    if (first !== undefined) handleSelectCountry(first);
                  }}
                  onAction={handleSelectCountry}
                  renderEmptyState={() => <div className="ui-phone-field__empty">{t.empty}</div>}
                >
                  {topRegions.length ? (
                    <>
                      <ListBoxSection header={t.common}>{topRegions.map(renderItem)}</ListBoxSection>
                      {restRegions.length ? <ListBoxSection header={t.all}>{restRegions.map(renderItem)}</ListBoxSection> : null}
                    </>
                  ) : (
                    restRegions.map(renderItem)
                  )}
                </ListBox>
              </Autocomplete>
            </Dialog>
          </Popover>
        </DialogTrigger>

        {currentCalling ? (
          <span id={codeId} className="ui-phone-field__code">
            {currentCalling}
          </span>
        ) : null}

        <Input
          ref={inputRef}
          aria-label={t.number}
          aria-describedby={describedBy}
          aria-invalid={isInvalid || undefined}
          aria-required={isRequired || undefined}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={placeholder}
          disabled={isDisabled}
          value={formatNational(digits, country)}
          onChange={(e) => onInput(e.target.value)}
          onBlur={() => setTouched(true)}
          className="ui-phone-field__input"
        />
      </div>
      {description ? (
        <span id={descId} className="ui-description">
          {description}
        </span>
      ) : null}
      {errorText ? (
        <span id={errId} className="ui-field-error" role="alert">
          {errorText}
        </span>
      ) : null}
    </div>
  );
}
