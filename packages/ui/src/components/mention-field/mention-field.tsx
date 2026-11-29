"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { useFilter } from "react-aria";
import type { Key } from "react-aria-components";
import { Autocomplete, Token, TokenField, TokenFieldValue, TokenInput } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { announce } from "../../lib/announce";
import { loadPinyin, looksLikePinyin, pinyinMatches, usePinyinReady } from "../../lib/pinyin";
import { Description, Label } from "../field/field";
import { ListBox, ListBoxItem } from "../listbox/listbox";
import { Popover } from "../popover/popover";
import "../text-field/text-field.css";
import { mentionFieldStrings } from "./mention-field.strings";
import "./mention-field.css";

/**
 * 支持在文本中通过触发字符插入结构化提及（如人员、文档或话题），选中的提及作为整体参与光标移动与整块删除，适用于评论、消息和任务描述。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface MentionOption {
  /** 被提及对象的唯一标识。 */
  id: string;
  /** 显示名称，选中后在文本中显示为“@名称”等带触发字符的形式。 */
  label: string;
  /** 补充说明（如科室、职位或邮箱），在下拉列表名称后展示，并参与搜索筛选。 */
  description?: string;
}

/** 文本内容片段，表示普通文本或一条带触发字符的提及（未指定 `trigger` 时取首个触发字符）。 */
export type MentionSegment = { type: "text"; text: string } | { type: "mention"; id: string; label: string; trigger?: string };

/** 单种提及触发配置，用于在 `triggers` 中同时定义多种提及（如 `@` 人员与 `#` 标签）。 */
export interface MentionTrigger {
  /** 触发字符，如“#”。 */
  char: string;
  /** 该触发字符对应的候选项列表。 */
  options: MentionOption[];
  /** 候选列表的可访问名称，如“标签”；默认使用“可提及对象”。 */
  label?: string;
  /** 异步搜索回调。输入触发字符后的查询词变化时调用，同时关闭组件本地筛选，请按需在外部防抖后更新 `options`。 */
  onSearch?: (query: string) => void;
  /** 是否处于异步加载状态，为 `true` 时候选列表展示“正在搜索…”。 */
  isLoading?: boolean;
  /**
   * 触发字符是否只在全部内容的最开头才弹出候选，用于 `/` 命令：前面有文字或提及时（如“请看 /help”）不触发。
   * 不开启时，触发字符位于开头或紧跟在空白之后都会触发。
   * @default false
   */
  onlyAtStart?: boolean;
  /**
   * 选中候选后的写法：`"mention"` 插入一个整体的提及标记；`"text"` 把触发字符加名称（如“/help”）作为普通文字写入并补一个空格，可以继续编辑和输入参数，内容片段里不会出现这一项的提及。
   * @default "mention"
   */
  insert?: "mention" | "text";
}

export interface MentionFieldProps {
  /** 可见标签。未提供可见标签时必须传入 `aria-label`。 */
  label?: ReactNode;
  /** 无可见标签时使用的可访问名称。 */
  "aria-label"?: string;
  /** 输入框下方的说明文字。 */
  description?: ReactNode;
  /** 单触发模式下的可提及对象列表。 */
  options?: MentionOption[];
  /** 默认内容片段（非受控）。 */
  defaultValue?: MentionSegment[];
  /** 内容发生变化时触发。 */
  onChange?: (value: MentionSegment[]) => void;
  /** 内容为空时的占位文字。 */
  placeholder?: string;
  /**
   * 单触发模式下的触发字符。
   * @default "@"
   */
  trigger?: string;
  /** 单触发模式下的异步搜索回调，用法同 `MentionTrigger.onSearch`。 */
  onSearch?: (query: string) => void;
  /** 单触发模式下是否正在异步搜索。 */
  isLoading?: boolean;
  /** 多触发模式配置，用于同时支持多种提及（如 `@` 人员与 `#` 标签）。传入该属性后会覆盖 `trigger`、`options`、`onSearch` 与 `isLoading`。 */
  triggers?: MentionTrigger[];
  /** 是否允许换行（按 `Shift + Enter` 换行），默认仅支持单行输入。 */
  allowsNewlines?: boolean;
  /** 候选列表未打开时按 `Enter` 触发的提交回调（如发送评论）。 */
  onSubmit?: () => void;
  /** 键盘按下事件（仅在候选列表未打开时透传，候选打开时的方向键、`Enter` 与 `Esc` 由列表处理）。 */
  onKeyDown?: (e: KeyboardEvent<HTMLElement>) => void;
  /** 是否禁用输入。 */
  isDisabled?: boolean;
  /** 附加到根元素的自定义类名。 */
  className?: string;
}

type Value = TokenFieldValue<string>;

// 标记的值里同时存触发字符和 id，中间用一个不会出现在文字里的分隔符
const SEP = "\u001f";
const tokenValue = (trigger: string, id: string) => `${trigger}${SEP}${id}`;
const parseToken = (value: string) => {
  const at = value.indexOf(SEP);
  return at < 0 ? { trigger: undefined, id: value } : { trigger: value.slice(0, at), id: value.slice(at + 1) };
};

const toSegments = (value: Value): MentionSegment[] =>
  value.segments.map((s) => {
    if (s.type !== "token") return { type: "text", text: s.text };
    const { trigger, id } = parseToken(String(s.value));
    return { type: "mention", id, label: s.text, trigger };
  });

const fromSegments = (segments: MentionSegment[], fallback: string): Value =>
  new TokenFieldValue<string>(
    segments.map((s) => (s.type === "mention" ? { type: "token", text: s.label, value: tokenValue(s.trigger ?? fallback, s.id) } : { type: "text", text: s.text })),
  );

/** 将内容片段转为纯文本，提及部分按“@名称”或“#标签”输出；未记录触发字符的提及默认使用 `trigger`。 */
export function mentionText(value: MentionSegment[], trigger = "@"): string {
  return value.map((s) => (s.type === "mention" ? `${s.trigger ?? trigger}${s.label}` : s.text)).join("");
}

/** 光标前面正在输入的提及：返回哪个触发字符、它的位置和搜索词；不在提及里时返回 null。几个触发字符时取离光标最近的 */
function activeQuery(value: Value, triggers: Pick<MentionTrigger, "char" | "onlyAtStart">[]) {
  const range = value.selectedRange;
  if (!range.isCollapsed) return null;
  const { index, offset } = range.current;
  const segment = value.segments[index];
  if (!segment || segment.type !== "text") return null;
  const before = segment.text.slice(0, offset);
  let at = -1;
  let trigger = "";
  for (const { char, onlyAtStart } of triggers) {
    // 只在最开头触发的（如 "/"）：必须是第一个片段的第一个字符，前面没有文字也没有提及
    const i = onlyAtStart ? (index === 0 && before.startsWith(char) ? 0 : -1) : before.lastIndexOf(char);
    if (i > at) [at, trigger] = [i, char];
  }
  if (at < 0) return null;
  // 触发字符前面是开头或空白（“a@b.com”不算），后面到光标之间没有空白，最多 20 个字
  if (at > 0 && !/\s/.test(before[at - 1]!)) return null;
  const query = before.slice(at + trigger.length);
  if (/\s/.test(query) || query.length > 20) return null;
  return { trigger, start: { index, offset: at }, end: { index, offset }, query };
}

/**
 * 提及输入框，基于 React Aria TokenField 与 Autocomplete 构建。
 * 输入触发字符后弹出候选列表，支持按名称、说明与拼音筛选，通过方向键与 `Enter` 选中，已插入的提及作为整体参与光标跳转与删除。
 *
 * @promote options, defaultValue, onChange, onSubmit
 */
export function MentionField({
  label,
  "aria-label": ariaLabel,
  description,
  options = [],
  defaultValue = [],
  onChange,
  placeholder,
  trigger = "@",
  onSearch,
  isLoading = false,
  triggers: triggersProp,
  allowsNewlines = false,
  onSubmit,
  onKeyDown,
  isDisabled = false,
  className,
}: MentionFieldProps) {
  const t = useStrings(mentionFieldStrings);
  const triggers: MentionTrigger[] = triggersProp ?? [{ char: trigger, options, onSearch, isLoading }];
  const [value, setValue] = useState<Value>(() => fromSegments(defaultValue, triggers[0]?.char ?? "@"));
  const [dismissed, setDismissed] = useState<string | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLDivElement>(null);
  // 占位文字用伪元素显示（contenteditable 没有 placeholder），读屏读 aria-placeholder。TokenInput 不转发它，直接写到元素上
  useEffect(() => {
    if (placeholder) inputRef.current?.setAttribute("aria-placeholder", placeholder);
    else inputRef.current?.removeAttribute("aria-placeholder");
  }, [placeholder]);
  const { contains } = useFilter({ sensitivity: "base" });
  const active = activeQuery(value, triggers);
  const current = active ? triggers.find((tr) => tr.char === active.trigger) : undefined;
  // 也按拼音匹配名字（如“@zmy”匹配“张明远”）。字典在第一次输入字母时才加载，加载好后重新渲染并重新筛选
  const pinyinReady = usePinyinReady();
  const query = active?.query;
  useEffect(() => {
    if (query !== undefined && looksLikePinyin(query)) void loadPinyin();
  }, [query]);
  // 异步搜索：搜索词变了就告诉使用方（同一个搜索词只说一次）
  const searchFor = current?.onSearch ? `${current.char}${SEP}${query}` : null;
  const lastSearch = useRef<string | null>(null);
  useEffect(() => {
    if (searchFor === null || searchFor === lastSearch.current || query === undefined) return;
    lastSearch.current = searchFor;
    current?.onSearch?.(query);
  });
  const matchText = (text: string, query: string) => contains(text, query) || (pinyinReady && pinyinMatches(text, query));
  const pool = current?.options ?? [];
  const matches =
    active && current
      ? current.onSearch
        ? pool
        : pool.filter((o) => matchText(o.label, active.query) || (o.description ? matchText(o.description, active.query) : false))
      : [];
  const loading = !!current?.isLoading;
  // Esc 关掉后，同一个搜索词不再自动打开。搜索中还没有结果时也打开（显示“正在搜索…”）
  const isOpen = active != null && (matches.length > 0 || loading) && dismissed !== `${active.start.index}:${active.start.offset}`;

  const update = (next: Value) => {
    setValue(next);
    onChange?.(toSegments(next));
  };

  const insert = (id: Key) => {
    const option = pool.find((o) => o.id === id);
    if (!option || !active) return;
    // 命令这类选中后还要接着写参数的：写成普通文字（"/help "），不是整体的提及
    const asText = current?.insert === "text";
    const next = value.replaceRangeWithSegments(
      active.start,
      active.end,
      asText
        ? [{ type: "text", text: `${active.trigger}${option.label} ` }]
        : [
            { type: "token", text: option.label, value: tokenValue(active.trigger, option.id) },
            { type: "text", text: " " },
          ],
    );
    update(next);
    announce(asText ? t.inserted({ name: `${active.trigger}${option.label}` }) : t.mentioned({ name: option.label }));
  };

  return (
    <div className={className ? `ui-mention-field ${className}` : "ui-mention-field"} data-disabled={isDisabled || undefined}>
      <Autocomplete filter={() => true} disableAutoFocusFirst={false}>
        <TokenField
          ref={fieldRef}
          value={value}
          onChange={(next: Value) => {
            update(next);
            setDismissed(null);
          }}
          aria-label={ariaLabel}
          allowsNewlines={allowsNewlines}
          isDisabled={isDisabled}
          onSubmit={isOpen ? undefined : onSubmit}
          onKeyDown={(e) => {
            if (e.key === "Escape" && isOpen && active) setDismissed(`${active.start.index}:${active.start.offset}`);
            else if (!isOpen) onKeyDown?.(e);
          }}
          className="ui-mention-field__field"
        >
          {label ? <Label>{label}</Label> : null}
          <TokenInput className="ui-mention-field__input" ref={inputRef} data-placeholder={placeholder} data-empty={value.toString() === "" || undefined}>
            {(segment) => (
              <Token className="ui-mention" data-trigger={parseToken(String(segment.value)).trigger}>
                {`${parseToken(String(segment.value)).trigger ?? triggers[0]?.char ?? "@"}${segment.text}`}
              </Token>
            )}
          </TokenInput>
          {description ? <Description>{description}</Description> : null}
        </TokenField>
        <Popover isOpen={isOpen} isNonModal triggerRef={fieldRef} placement="bottom start" className="ui-mention-field__popover">
          <ListBox
            aria-label={current?.label ?? t.options}
            items={matches}
            onAction={insert}
            aria-busy={loading || undefined}
            renderEmptyState={() => <div className="ui-listbox__empty">{t.searching}</div>}
          >
            {(o: MentionOption) => (
              <ListBoxItem id={o.id} textValue={o.label} description={o.description}>
                {o.label}
              </ListBoxItem>
            )}
          </ListBox>
        </Popover>
      </Autocomplete>
    </div>
  );
}
