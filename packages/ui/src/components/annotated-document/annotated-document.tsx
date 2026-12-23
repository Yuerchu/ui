"use client";

import type { ReactNode, Ref } from "react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useFocusRing } from "react-aria";
import { Button as AriaButton } from "react-aria-components";
import { useStrings } from "../../lib/i18n";
import { isImeComposing } from "../../lib/ime";
import { announce } from "../../lib/announce";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { TextArea } from "../text-area/text-area";
import { annotatedDocumentStrings } from "./annotated-document.strings";
import "./annotated-document.css";

/**
 * 在渲染好的文档正文中划词或按段添加批注，并在侧边栏集中浏览与定位。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

/**
 * 批注的引文定位信息（基于 W3C TextQuoteSelector），通过原文与前后上下文在文档修订后重新匹配位置；匹配失败时界面显示“原文已改”。
 */
export interface TextQuote {
  /** 被批注的原文。 */
  exact: string;
  /** 原文前面的一小段文字，用于区分重复出现的同一句话。 */
  prefix?: string;
  /** 原文后面的一小段文字。 */
  suffix?: string;
}

export interface Annotation {
  /** 批注的唯一标识。 */
  id: string;
  /** 批注所关联的引文位置。 */
  quote: TextQuote;
  /** 批注正文内容。 */
  body: string;
  /** 批注作者信息，可传入头像与姓名组合。 */
  author?: ReactNode;
  /** 批注状态：`draft` 为草稿，可编辑和删除；`submitted` 为已提交。 */
  state?: "draft" | "submitted";
}

export interface AnnotatedDocumentProps {
  /** 文档正文内容，通常传入 Markdown 渲染结果。 */
  children: ReactNode;
  /** 受控的批注列表。 */
  annotations: Annotation[];
  /** 新增批注的回调，未传入时组件处于只读模式。 */
  onAdd?: (quote: TextQuote, body: string) => void;
  /** 编辑草稿批注内容的回调。 */
  onEdit?: (id: string, body: string) => void;
  /** 删除草稿批注的回调。 */
  onRemove?: (id: string) => void;
  /** 选中正文文字后，在浮动操作区“添加批注”旁渲染的额外快捷操作（如直接引用到对话）。 */
  selectionActions?: (quote: TextQuote, helpers: { clearSelection: () => void }) => ReactNode;
  /** 渲染在每条批注卡片操作区的额外按钮（草稿与已提交批注均适用，编辑态下隐藏）。 */
  annotationActions?: (annotation: Annotation) => ReactNode;
  /** 批注栏顶部插槽，可用于放置标题、筛选器或关闭按钮。 */
  railHeader?: ReactNode;
  /** 批注栏底部插槽，可用于放置汇总发送或导出按钮。 */
  railFooter?: ReactNode;
  /** 进入或退出新建批注起草态时的通知回调。 */
  onDraftChange?: (isDrafting: boolean) => void;
  /** 文档区域的可访问名称。 */
  "aria-label": string;
  /** 自定义类名。 */
  className?: string;
  /** 根元素的 DOM 引用。 */
  ref?: Ref<HTMLDivElement>;
}

/** 引文前后各记多少字 */
const CONTEXT = 32;
/** 键盘逐段选择时，哪些元素算一段 */
const BLOCKS = "p, li, h1, h2, h3, h4, h5, h6, pre, blockquote, td, th, dt, dd";

// ---------- 文字和位置 ----------

interface TextIndex {
  text: string;
  nodes: { node: Text; start: number }[];
}

function indexText(root: Node): TextIndex {
  const nodes: TextIndex["nodes"] = [];
  let text = "";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    nodes.push({ node, start: text.length });
    text += node.data;
  }
  return { text, nodes };
}

/** 全文里的位置 → (文字节点, 节点里的位置) */
function pointAt(index: TextIndex, offset: number): [Text, number] | null {
  for (let i = index.nodes.length - 1; i >= 0; i--) {
    const { node, start } = index.nodes[i]!;
    if (offset >= start) return [node, Math.min(offset - start, node.data.length)];
  }
  return null;
}

function rangeAt(index: TextIndex, start: number, end: number): Range | null {
  const a = pointAt(index, start);
  const b = pointAt(index, end);
  if (!a || !b) return null;
  const range = document.createRange();
  range.setStart(a[0], a[1]);
  range.setEnd(b[0], b[1]);
  return range;
}

/** 某个节点里的位置 → 全文里的位置 */
function offsetOf(root: Node, node: Node, offset: number): number {
  const range = document.createRange();
  range.setStart(root, 0);
  range.setEnd(node, offset);
  return range.toString().length;
}

/** 一段文字 → 引文（原文 + 前后各 CONTEXT 个字） */
function describe(root: Node, range: Range): TextQuote {
  const { text } = indexText(root);
  const start = offsetOf(root, range.startContainer, range.startOffset);
  const end = offsetOf(root, range.endContainer, range.endOffset);
  return { exact: text.slice(start, end), prefix: text.slice(Math.max(0, start - CONTEXT), start), suffix: text.slice(end, end + CONTEXT) };
}

/** 两段文字从某一头开始有几个字相同 */
function matchLength(a: string, b: string, fromEnd: boolean): number {
  let n = 0;
  while (n < a.length && n < b.length && (fromEnd ? a[a.length - 1 - n] === b[b.length - 1 - n] : a[n] === b[n])) n++;
  return n;
}

/** 引文 → 文档里的那段文字。原文出现几次时，选前后文最吻合的那一处；找不到返回 null（原文已改） */
function anchor(index: TextIndex, quote: TextQuote): Range | null {
  if (!quote.exact) return null;
  let best = -1;
  let bestScore = -1;
  for (let at = index.text.indexOf(quote.exact); at !== -1; at = index.text.indexOf(quote.exact, at + 1)) {
    const score =
      matchLength(index.text.slice(Math.max(0, at - CONTEXT), at), quote.prefix ?? "", true) +
      matchLength(index.text.slice(at + quote.exact.length), quote.suffix ?? "", false);
    if (score > bestScore) {
      best = at;
      bestScore = score;
    }
  }
  return best === -1 ? null : rangeAt(index, best, best + quote.exact.length);
}

// ---------- 高亮：CSS 自定义高亮（不改 DOM，不会和 React 冲突）。几个文档共用同一个高亮名字，按实例合并 ----------

const highlightRanges = new Map<string, Map<string, Range[]>>();

function setHighlight(name: string, owner: string, ranges: Range[]) {
  if (typeof CSS === "undefined" || !("highlights" in CSS) || typeof Highlight === "undefined") return;
  const owners = highlightRanges.get(name) ?? new Map<string, Range[]>();
  if (ranges.length) owners.set(owner, ranges);
  else owners.delete(owner);
  highlightRanges.set(name, owners);
  const all = [...owners.values()].flat();
  if (all.length) CSS.highlights.set(name, new Highlight(...all));
  else CSS.highlights.delete(name);
}

// ---------- 组件 ----------

interface Draft {
  quote: TextQuote;
  /** 从哪里开始的：键盘选段时焦点要回到文档 */
  fromKeyboard: boolean;
}

/**
 * 支持鼠标划词与键盘逐段批注的文档审阅容器，利用 CSS 自定义高亮标记原文，并在侧栏提供批注定位与失效引文提示。
 *
 * @promote annotations, onAdd, onEdit, onRemove, aria-label
 */
export function AnnotatedDocument({
  children,
  annotations,
  onAdd,
  onEdit,
  onRemove,
  selectionActions,
  annotationActions,
  railHeader,
  railFooter,
  onDraftChange,
  "aria-label": ariaLabel,
  className,
  ref,
}: AnnotatedDocumentProps) {
  const t = useStrings(annotatedDocumentStrings);
  const owner = useId();
  const { focusProps, isFocusVisible } = useFocusRing();
  const hintId = useId();
  const docRef = useRef<HTMLDivElement>(null);
  const [ranges, setRanges] = useState<Map<string, Range>>(new Map());
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftText, setDraftText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  // 鼠标选中文字后“添加批注”按钮的位置（相对文档区域）
  const [selection, setSelection] = useState<{ quote: TextQuote; top: number; left: number } | null>(null);
  // 键盘逐段选择：当前是第几段
  const [blockIndex, setBlockIndex] = useState(-1);
  // 开始写批注、开始编辑时焦点移到输入框
  const draftInput = useRef<HTMLTextAreaElement>(null);
  const editInput = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (draft) draftInput.current?.focus();
  }, [draft]);
  useEffect(() => {
    if (editingId) editInput.current?.focus();
  }, [editingId]);

  // 文档内容或批注变了：重新找每条批注的位置
  useLayoutEffect(() => {
    const doc = docRef.current;
    if (!doc) return;
    const index = indexText(doc);
    const next = new Map<string, Range>();
    for (const a of annotations) {
      const range = anchor(index, a.quote);
      if (range) next.set(a.id, range);
    }
    setRanges(next);
  }, [annotations, children]);

  // 高亮：所有批注、当前选中的批注、键盘当前的段落
  useEffect(() => {
    setHighlight("ui-annotation", owner, [...ranges.values()]);
    const active = activeId ? ranges.get(activeId) : undefined;
    setHighlight("ui-annotation-active", owner, active ? [active] : []);
  }, [ranges, activeId, owner]);
  useEffect(() => {
    const block = blockIndex >= 0 ? blocksOf(docRef.current)[blockIndex] : undefined;
    if (!block) {
      setHighlight("ui-annotation-cursor", owner, []);
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(block);
    setHighlight("ui-annotation-cursor", owner, [range]);
  }, [blockIndex, owner, children]);
  useEffect(
    () => () => {
      for (const name of ["ui-annotation", "ui-annotation-active", "ui-annotation-cursor"]) setHighlight(name, owner, []);
    },
    [owner],
  );

  // 鼠标、触屏选中文字：在选区旁边放“添加批注”（或自定义选区操作）
  const hasSelectionUi = Boolean(onAdd || selectionActions);
  useEffect(() => {
    if (!hasSelectionUi) return;
    const onSelectionChange = () => {
      const doc = docRef.current;
      const sel = document.getSelection();
      if (!doc || !sel || sel.isCollapsed || sel.rangeCount === 0) return setSelection(null);
      const range = sel.getRangeAt(0);
      if (!doc.contains(range.commonAncestorContainer) || !range.toString().trim()) return setSelection(null);
      const rect = range.getBoundingClientRect();
      const box = doc.getBoundingClientRect();
      const clampedLeft = Math.max(0, Math.min(rect.left - box.left, Math.max(0, box.width - 180)));
      setSelection({ quote: describe(doc, range), top: rect.bottom - box.top + doc.scrollTop, left: clampedLeft });
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () => document.removeEventListener("selectionchange", onSelectionChange);
  }, [hasSelectionUi]);

  const startDraft = (quote: TextQuote, fromKeyboard: boolean) => {
    setDraft({ quote, fromKeyboard });
    setDraftText("");
    setSelection(null);
    onDraftChange?.(true);
  };
  const closeDraft = () => {
    const back = draft?.fromKeyboard;
    setDraft(null);
    onDraftChange?.(false);
    if (back) docRef.current?.focus();
  };
  const clearSelection = () => {
    document.getSelection()?.removeAllRanges();
    setSelection(null);
  };

  const focusAnnotation = (id: string) => {
    setActiveId(id);
    const range = ranges.get(id);
    const el = range?.startContainer.parentElement;
    el?.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
  };

  // 文档区域的键盘、点击：挂原生事件（读最新的状态用 ref）
  const latest = useRef({ ranges, blockIndex, onAdd, startDraft });
  latest.current = { ranges, blockIndex, onAdd, startDraft };
  useEffect(() => {
    const doc = docRef.current;
    if (!doc) return;
    // 点到被批注的文字：选中那条批注
    const onClick = (e: MouseEvent) => {
      if (!document.getSelection()?.isCollapsed) return;
      const caret = caretAt(e.clientX, e.clientY);
      if (!caret) return;
      for (const [id, range] of latest.current.ranges) {
        if (range.isPointInRange(caret[0], caret[1])) return setActiveId(id);
      }
    };
    // ↑ ↓ 逐段移动，Enter 给整段加批注，Esc 退出
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target !== doc) return;
      const blocks = blocksOf(doc);
      if (!blocks.length) return;
      const { blockIndex: current, onAdd: canAdd, startDraft: start } = latest.current;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const next = current < 0 ? 0 : Math.max(0, Math.min(blocks.length - 1, current + (e.key === "ArrowDown" ? 1 : -1)));
        setBlockIndex(next);
        const block = blocks[next]!;
        block.scrollIntoView?.({ block: "nearest" });
        announce(t.paragraph({ n: next + 1, total: blocks.length, text: (block.textContent ?? "").slice(0, 60) }));
      } else if (e.key === "Enter" && canAdd && current >= 0) {
        e.preventDefault();
        const range = document.createRange();
        range.selectNodeContents(blocks[current]!);
        start(describe(doc, range), true);
      } else if (e.key === "Escape") {
        setBlockIndex(-1);
      }
    };
    const onFocusOut = (e: FocusEvent) => {
      if (!doc.contains(e.relatedTarget as Node | null)) setBlockIndex(-1);
    };
    doc.addEventListener("click", onClick);
    doc.addEventListener("keydown", onKeyDown);
    doc.addEventListener("focusout", onFocusOut);
    return () => {
      doc.removeEventListener("click", onClick);
      doc.removeEventListener("keydown", onKeyDown);
      doc.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  const orphaned = annotations.filter((a) => !ranges.has(a.id));
  // 批注栏按在文档里的先后排，找不到原文的放最后
  const ordered = [...annotations].sort((a, b) => {
    const ra = ranges.get(a.id);
    const rb = ranges.get(b.id);
    if (!ra || !rb) return ra ? -1 : rb ? 1 : 0;
    return ra.compareBoundaryPoints(Range.START_TO_START, rb);
  });
  const quoteText = (q: TextQuote) => (q.exact.length > 80 ? `${q.exact.slice(0, 80)}…` : q.exact);

  return (
    <div ref={ref} className={className ? `ui-annotated ${className}` : "ui-annotated"}>
      {/* 文档区域要能聚焦：键盘用 ↑ ↓ 逐段选择、Enter 加批注 */}
      <div
        {...focusProps}
        ref={docRef}
        className="ui-annotated__doc"
        data-focus-visible={isFocusVisible || undefined}
        role="region"
        aria-label={ariaLabel}
        aria-describedby={onAdd ? hintId : undefined}
        tabIndex={0}
      >
        {children}
        {selection && hasSelectionUi ? (
          <div ref={keepSelection} className="ui-annotated__float" style={{ top: selection.top, left: selection.left }}>
            {onAdd ? (
              <Button size="sm" variant="secondary" onPress={() => startDraft(selection.quote, false)}>
                {t.add}
              </Button>
            ) : null}
            {selectionActions?.(selection.quote, { clearSelection })}
          </div>
        ) : null}
      </div>
      {onAdd ? (
        <p id={hintId} className="ui-annotated__hint">
          {t.hint}
        </p>
      ) : null}

      <section className="ui-annotated__rail" aria-label={t.rail({ name: ariaLabel ?? "" })}>
        {railHeader ? <div className="ui-annotated__rail-header">{railHeader}</div> : null}
        {draft ? (
          <div className="ui-annotated__card" data-draft="">
            <blockquote className="ui-annotated__quote">{quoteText(draft.quote)}</blockquote>
            <TextArea
              ref={draftInput}
              aria-label={t.content}
              rows={2}
              value={draftText}
              onChange={setDraftText}
              onKeyDown={(e) => {
                if (isImeComposing(e)) return;
                if (e.key === "Escape") {
                  e.preventDefault();
                  closeDraft();
                } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && draftText.trim()) {
                  e.preventDefault();
                  onAdd?.(draft.quote, draftText.trim());
                  announce(t.added);
                  closeDraft();
                }
              }}
            />
            <div className="ui-annotated__actions">
              <Button size="sm" variant="ghost" onPress={closeDraft}>
                {t.cancel}
              </Button>
              <Button
                size="sm"
                isDisabled={!draftText.trim()}
                onPress={() => {
                  onAdd?.(draft.quote, draftText.trim());
                  announce(t.added);
                  closeDraft();
                }}
              >
                {t.addShort}
              </Button>
            </div>
          </div>
        ) : null}
        {annotations.length === 0 && !draft ? <p className="ui-annotated__empty">{t.empty}</p> : null}
        <ul className="ui-annotated__list">
          {ordered.map((a) => {
            const isOrphaned = orphaned.includes(a);
            const isDraft = a.state === "draft";
            const extraActions = editingId !== a.id ? annotationActions?.(a) : null;
            const hasDraftButtons = isDraft && editingId !== a.id && Boolean(onEdit || onRemove);
            return (
              <li key={a.id} className="ui-annotated__card" data-active={activeId === a.id || undefined} data-orphaned={isOrphaned || undefined}>
                <AriaButton
                  className="ui-annotated__target"
                  aria-current={activeId === a.id || undefined}
                  aria-label={t.goTo({ quote: quoteText(a.quote) })}
                  isDisabled={isOrphaned}
                  onPress={() => focusAnnotation(a.id)}
                >
                  <blockquote className="ui-annotated__quote">{quoteText(a.quote)}</blockquote>
                </AriaButton>
                <div className="ui-annotated__meta">
                  {a.author ? <span className="ui-annotated__author">{a.author}</span> : null}
                  {isDraft ? (
                    <Badge size="sm" tone="neutral">
                      {t.draft}
                    </Badge>
                  ) : null}
                  {isOrphaned ? (
                    <Badge size="sm" tone="warning">
                      {t.changed}
                    </Badge>
                  ) : null}
                </div>
                {editingId === a.id ? (
                  <>
                    <TextArea
                      ref={editInput}
                      aria-label={t.content}
                      rows={2}
                      value={editText}
                      onChange={setEditText}
                      onKeyDown={(e) => {
                        if (isImeComposing(e)) return;
                        if (e.key === "Escape") {
                          e.preventDefault();
                          setEditingId(null);
                        } else if (e.key === "Enter" && (e.ctrlKey || e.metaKey) && editText.trim()) {
                          e.preventDefault();
                          onEdit?.(a.id, editText.trim());
                          setEditingId(null);
                        }
                      }}
                    />
                    <div className="ui-annotated__actions">
                      <Button size="sm" variant="ghost" onPress={() => setEditingId(null)}>
                        {t.cancel}
                      </Button>
                      <Button
                        size="sm"
                        isDisabled={!editText.trim()}
                        onPress={() => {
                          onEdit?.(a.id, editText.trim());
                          setEditingId(null);
                        }}
                      >
                        {t.save}
                      </Button>
                    </div>
                  </>
                ) : (
                  <p className="ui-annotated__body">{a.body}</p>
                )}
                {hasDraftButtons || extraActions ? (
                  <div className="ui-annotated__actions">
                    {extraActions}
                    {isDraft && onEdit ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onPress={() => {
                          setEditingId(a.id);
                          setEditText(a.body);
                        }}
                      >
                        {t.edit}
                      </Button>
                    ) : null}
                    {isDraft && onRemove ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        onPress={() => {
                          onRemove(a.id);
                          announce(t.removed);
                        }}
                      >
                        {t.remove}
                      </Button>
                    ) : null}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
        {railFooter ? <div className="ui-annotated__rail-footer">{railFooter}</div> : null}
      </section>
    </div>
  );
}

/** 在“添加批注”按钮上按下时不清掉文字选区（不然按钮会在点击完成前消失） */
function keepSelection(el: HTMLDivElement | null) {
  if (!el) return;
  const prevent = (e: MouseEvent) => e.preventDefault();
  el.addEventListener("mousedown", prevent);
  return () => el.removeEventListener("mousedown", prevent);
}

/** 文档里的段落（不包含别的段落的那一层，例如 li 里有 p 时取 p） */
function blocksOf(root: HTMLElement | null): HTMLElement[] {
  if (!root) return [];
  return [...root.querySelectorAll<HTMLElement>(BLOCKS)].filter((el) => !el.querySelector(BLOCKS) && el.textContent?.trim());
}

/** 屏幕坐标 → 文字里的位置（不同浏览器的 API 不一样） */
function caretAt(x: number, y: number): [Node, number] | null {
  const doc = document as Document & {
    caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null;
    caretRangeFromPoint?: (x: number, y: number) => Range | null;
  };
  if (doc.caretPositionFromPoint) {
    const pos = doc.caretPositionFromPoint(x, y);
    return pos ? [pos.offsetNode, pos.offset] : null;
  }
  const range = doc.caretRangeFromPoint?.(x, y);
  return range ? [range.startContainer, range.startOffset] : null;
}
