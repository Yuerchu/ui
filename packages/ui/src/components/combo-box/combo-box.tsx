"use client";

import type { ReactNode, Ref, RefObject } from "react";
import { useContext } from "react";
import { mergeRefs, useObjectRef } from "react-aria";
import type { ButtonProps as AriaButtonProps, ComboBoxProps as AriaComboBoxProps, ValidationResult } from "react-aria-components";
import {
  Button as AriaButton,
  ButtonContext,
  Collection,
  ComboBox as AriaComboBox,
  ComboBoxStateContext,
  ListBoxLoadMoreItem,
} from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { withUiClass } from "../../lib/class-name";
import { useCompositionFilter } from "../../lib/composition-filter";
import { ChevronDownIcon, XIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { Description, FieldError, Label } from "../field/field";
import { ListBox } from "../listbox/listbox";
import { Popover } from "../popover/popover";
import { Spinner } from "../spinner/spinner";
import { Input } from "../text-field/text-field";
import { comboBoxStrings } from "./combo-box.strings";
import "./combo-box.css";

/**
 * 支持输入筛选、中文拼音匹配以及异步加载的组合框，适用于选项数量较多或需要允许自定义输入的场景。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface ComboBoxProps<T extends object> extends Omit<AriaComboBoxProps<T>, "children"> {
  /** 可见标签；不显示可见标签时请传入 `aria-label`。 */
  label?: ReactNode;
  /** 输入框下方的辅助说明文字。 */
  description?: ReactNode;
  /** 校验失败时显示的错误信息。 */
  errorMessage?: string | ((validation: ValidationResult) => string);
  /** 输入框占位文字，例如“输入城市名称”。 */
  placeholder?: string;
  /**
   * 尺寸，对应控件高度 `--control-sm`、`--control-md`、`--control-lg`。
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /** 选项列表，静态写法传入 `ListBoxItem` / `ListBoxSection`，动态数据配合 `items` 传入渲染函数。 */
  children?: ReactNode | ((item: T) => ReactNode);
  /**
   * 有输入内容时是否在右侧显示清除按钮（不进入 `Tab` 键序）。
   * @default false
   */
  isClearable?: boolean;
  /**
   * 是否正在加载选项（如异步检索请求中）。为 `true` 时输入框右侧显示加载指示器，列表为空时显示“加载中…”而非“没有匹配的选项”。
   * @default false
   */
  isLoading?: boolean;
  /** 指向底层的 `input` 元素。 */
  ref?: Ref<HTMLInputElement>;
  /** 列表滚动到底部时触发的分页加载回调；传入后组件会停用本地过滤，需配合 `onInputChange` 由服务端返回筛选结果。 */
  onLoadMore?: () => void;
  /**
   * 是否正在加载下一页，为 `true` 时列表底部显示加载指示器。
   * @default false
   */
  isLoadingMore?: boolean;
}

/**
 * 组合框组件，基于 React Aria `ComboBox` 封装。输入时按“包含”过滤并支持拼音匹配，组字期间暂不筛选；开启 `allowsCustomValue` 时允许输入列表之外的值。
 *
 * @promote selectedKey, defaultSelectedKey, onSelectionChange, inputValue, onInputChange, items, allowsCustomValue, menuTrigger, isRequired, isInvalid, isDisabled, disabledKeys, name
 */
export function ComboBox<T extends object>({
  label,
  description,
  errorMessage,
  placeholder,
  size = "md",
  children,
  isClearable = false,
  isLoading = false,
  onLoadMore,
  isLoadingMore = false,
  className,
  ref,
  ...props
}: ComboBoxProps<T>) {
  const t = useStrings(comboBoxStrings);
  const inputRef = useObjectRef<HTMLInputElement>(null);
  // 输入法组字时不按拼音字母筛选（见 lib/composition-filter.ts）
  const { filter, inputProps } = useCompositionFilter();
  return (
    <AriaComboBox
      // 有加载更多时筛选交给服务端（见 onLoadMore）
      defaultFilter={onLoadMore ? () => true : filter}
      allowsEmptyCollection
      {...props}
      className={withUiClass("ui-text-field ui-combo-box", className)}
      data-size={size}
    >
      {label ? <Label>{label}</Label> : null}
      <div className="ui-text-field__control">
        <Input ref={mergeRefs(ref, inputRef)} placeholder={placeholder} {...inputProps} />
        <div className="ui-combo-box__end">
          {isLoading ? <Spinner size="sm" aria-label={t.loadingOptions} /> : null}
          {isClearable && !props.isDisabled && !props.isReadOnly ? <ComboBoxClear inputRef={inputRef} /> : null}
          <AriaButton className="ui-combo-box__button">
            <ChevronDownIcon />
          </AriaButton>
        </div>
      </div>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Popover className="ui-combo-box__popover">
        <ListBox
          renderEmptyState={() => <div className="ui-listbox__empty">{isLoading ? t.loading : t.empty}</div>}
        >
          {onLoadMore ? (
            <>
              {typeof children === "function" ? <Collection items={props.items}>{children}</Collection> : children}
              <ListBoxLoadMoreItem onLoadMore={onLoadMore} isLoading={isLoadingMore} className="ui-combo-box__more">
                <Spinner size="sm" aria-label={t.loadingMore} />
              </ListBoxLoadMoreItem>
            </>
          ) : (
            children
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}

/** 清除按钮：清空输入和选中的值，焦点回到输入框 */
function ComboBoxClear({ inputRef }: { inputRef: RefObject<HTMLInputElement | null> }) {
  const t = useStrings(comboBoxStrings);
  const state = useContext(ComboBoxStateContext);
  if (!state || state.inputValue === "") return null;
  return (
    // 换掉 ComboBox 给箭头按钮准备的 ButtonContext，并像 SearchField 的清除按钮一样不进 Tab 顺序
    <ButtonContext.Provider value={{ excludeFromTabOrder: true } as AriaButtonProps}>
      <Button
        className="ui-combo-box__clear"
        variant="ghost"
        size="sm"
        icon={<XIcon />}
        aria-label={t.clear}
        onPress={() => {
          state.setValue(Array.isArray(state.value) ? [] : null);
          state.setInputValue("");
          inputRef.current?.focus();
          announce(t.cleared);
        }}
      />
    </ButtonContext.Provider>
  );
}
