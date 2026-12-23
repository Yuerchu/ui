"use client";

import type { KeyboardEvent, ReactNode, Ref } from "react";
import { useContext, useState } from "react";
import { ComboBox as AriaComboBox, ComboBoxStateContext } from "react-aria-components";
import { withUiClass } from "../../lib/class-name";
import { useStrings } from "../../lib/i18n";
import { isImeComposing } from "../../lib/ime";
import { ClockIcon, SearchIcon } from "../../lib/icons";
import { ListBox, ListBoxItem, ListBoxSection } from "../listbox/listbox";
import { Popover } from "../popover/popover";
import { Input } from "../text-field/text-field";
import { siteSearchStrings } from "./site-search.strings";
import "../combo-box/combo-box.css";
import "./site-search.css";

/**
 * 用于站点或文档顶部的内容搜索框，聚焦时展示最近搜索与热门词条，输入时展示匹配联想词并支持键盘选择提交。
 *
 * @packageDocumentation
 * @category 导航
 * @status 实验中
 */

export interface SiteSearchProps {
  /** 触发搜索时的回调；按 Enter 或选择最近搜索、热门词条、联想词时调用，传入去除首尾空格后的关键词（空字符串不触发）。 */
  onSubmit: (query: string) => void;
  /** 受控模式下输入框的当前文本。 */
  value?: string;
  /** 非受控模式下输入框的初始文本。 */
  defaultValue?: string;
  /** 输入内容变化时的回调，常用于按当前关键词请求联想词。 */
  onChange?: (value: string) => void;
  /** 最近搜索记录（最新项在前），输入框为空时展示。 */
  history?: readonly string[];
  /** 清除最近搜索记录的回调；传入后会在最近搜索末尾显示“清除搜索记录”项。 */
  onClearHistory?: () => void;
  /** 按热度排序的热门词条列表，输入框为空时展示在最近搜索下方并附带排名。 */
  trending?: readonly string[];
  /** 按当前输入匹配得到的联想词列表；输入框非空时原样展示并高亮匹配片段。 */
  suggestions?: readonly string[];
  /**
   * 是否正在加载联想词；尚无结果时下拉区域会展示“正在查找”提示。
   * @default false
   */
  isLoading?: boolean;
  /** 输入框占位提示，例如“搜索图号、项目名称或规范”。 */
  placeholder?: string;
  /**
   * 读屏名称。
   * @default "搜索"（英文界面 "Search"）
   */
  "aria-label"?: string;
  /**
   * 输入框尺寸；放入站点顶栏操作区时通常使用 `sm`。
   * @default "md"
   */
  size?: "sm" | "md";
  /** 指向内部输入元素的引用。 */
  ref?: Ref<HTMLInputElement>;
  /** 根元素上的类名。 */
  className?: string;
}

const CLEAR_HISTORY = "clear-history";

/**
 * 站点搜索输入框。基于 React Aria ComboBox 实现，聚焦即展开下拉列表，可用上下方向键切换选项并按 Enter 选中；未定位到任何选项时按 Enter 直接提交当前输入，选中选项后关键词保留在输入框中。
 */
export function SiteSearch({
  onSubmit,
  value,
  defaultValue,
  onChange,
  history = [],
  onClearHistory,
  trending = [],
  suggestions = [],
  isLoading = false,
  placeholder,
  "aria-label": ariaLabelProp,
  size = "md",
  ref,
  className,
}: SiteSearchProps) {
  const t = useStrings(siteSearchStrings);
  const [inner, setInner] = useState(defaultValue ?? "");
  const query = value ?? inner;
  const setQuery = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  const submit = (text: string) => {
    const trimmed = text.trim();
    if (trimmed) onSubmit(trimmed);
  };
  const typing = query.trim() !== "";

  return (
    <AriaComboBox
      aria-label={ariaLabelProp ?? t.search}
      className={withUiClass("ui-text-field ui-combo-box ui-site-search", className)}
      data-size={size}
      menuTrigger="focus"
      allowsCustomValue
      allowsEmptyCollection={typing && isLoading}
      // 选项由使用方按输入给好，这里不再筛选
      defaultFilter={() => true}
      inputValue={query}
      onInputChange={setQuery}
      selectedKey={null}
      onSelectionChange={(key) => {
        if (key == null) return;
        const id = String(key);
        if (id === CLEAR_HISTORY) {
          onClearHistory?.();
          return;
        }
        const text = id.slice(id.indexOf(":") + 1);
        setQuery(text);
        submit(text);
      }}
    >
      <div className="ui-text-field__control" data-has-icon>
        <span className="ui-text-field__icon" aria-hidden="true">
          <SearchIcon />
        </span>
        <SubmitOnEnter ref={ref} placeholder={placeholder} onEnter={() => submit(query)} />
      </div>
      <Popover className="ui-combo-box__popover ui-site-search__popover">
        <ListBox renderEmptyState={() => <div className="ui-listbox__empty">{t.loading}</div>}>
          {typing ? (
            <ListBoxSection aria-label={t.suggestions}>
              {suggestions.map((text) => (
                <ListBoxItem key={text} id={`s:${text}`} textValue={text} icon={<SearchIcon />}>
                  <Highlight text={text} query={query.trim()} />
                </ListBoxItem>
              ))}
            </ListBoxSection>
          ) : (
            <>
              {history.length ? (
                <ListBoxSection header={t.history}>
                  {history.map((text) => (
                    <ListBoxItem key={text} id={`h:${text}`} textValue={text} icon={<ClockIcon />}>
                      {text}
                    </ListBoxItem>
                  ))}
                  {onClearHistory ? (
                    <ListBoxItem id={CLEAR_HISTORY} className="ui-site-search__clear-history">
                      {t.clearHistory}
                    </ListBoxItem>
                  ) : null}
                </ListBoxSection>
              ) : null}
              {trending.length ? (
                <ListBoxSection header={t.trending}>
                  {trending.map((text, index) => (
                    <ListBoxItem key={text} id={`t:${text}`} textValue={text}>
                      <span className="ui-site-search__rank" data-top={index < 3 || undefined} aria-hidden="true">
                        {index + 1}
                      </span>
                      {text}
                    </ListBoxItem>
                  ))}
                </ListBoxSection>
              ) : null}
            </>
          )}
        </ListBox>
      </Popover>
    </AriaComboBox>
  );
}

/** 输入框：下拉里没有移到任何选项时，Enter 直接搜输入的文字（输入法组字时的 Enter 不算） */
function SubmitOnEnter({ ref, placeholder, onEnter }: { ref?: Ref<HTMLInputElement>; placeholder?: string; onEnter: () => void }) {
  const state = useContext(ComboBoxStateContext);
  return (
    <Input
      ref={ref}
      placeholder={placeholder}
      enterKeyHint="search"
      onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key !== "Enter" || isImeComposing(e)) return;
        if (state?.isOpen && state.selectionManager.focusedKey != null) return;
        onEnter();
        state?.close();
      }}
    />
  );
}

/** 联想词里和输入相同的部分加粗（不分大小写，只标第一处） */
function Highlight({ text, query }: { text: string; query: string }): ReactNode {
  const at = query ? text.toLowerCase().indexOf(query.toLowerCase()) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <strong className="ui-site-search__match">{text.slice(at, at + query.length)}</strong>
      {text.slice(at + query.length)}
    </>
  );
}
