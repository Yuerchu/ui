"use client";

import { diffArrays } from "diff";
import type { Ref } from "react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { mergeProps, useFocusRing, useFocusWithin, useHover, useKeyboard } from "react-aria";
import { Button as AriaButton, Toolbar } from "react-aria-components";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { isImeComposing } from "../../lib/ime";
import { CheckIcon, ChevronDownIcon, ChevronUpIcon, RegenerateIcon, XIcon } from "../../lib/icons";
import { splitWords } from "../../lib/words";
import { Button } from "../button/button";
import { inlineDiffStrings } from "./inline-diff.strings";
import "./inline-diff.css";

/**
 * 在文本段落中按词标注增删差异，支持流式增量展示与逐处接受、拒绝或撤销。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface InlineDiffProps {
  /** 原始文本内容。 */
  original: string;
  /** 建议的改写文本。与原文按词比对（中文按词典切词）后合并渲染。 */
  suggested: string;
  /**
   * 标记改写内容是否仍在流式生成。为 `true` 时只展示已生成部分的差异，未输出到的原文保留原样且不可操作；恢复为 `false` 后进入逐处审阅。
   * @default false
   */
  isStreaming?: boolean;
  /** 每次接受、拒绝或撤销后触发，返回当前组合文本（已接受使用新文本，其余保留原文）。 */
  onChange?: (text: string) => void;
  /** 所有改动均处理完成时触发（若撤销后再次全部处理完会重新触发）。 */
  onDone?: (text: string) => void;
  /**
   * 审阅区域的无障碍名称。
   * @default "修改建议"（英文界面 "Suggested edits"）
   */
  "aria-label"?: string;
  /** 自定义根元素类名。 */
  className?: string;
}

type Piece = { type: "same"; text: string } | { type: "change"; id: string; removed: string; added: string };
type Decision = "accept" | "reject";

/**
 * 按词比较，连续的删除和新增合成一处改动；两处改动之间只隔着空白时并成一处。
 * 流式时 suggested 只是前缀：最后一处改动里删掉的原文其实是还没写到的部分，拿出来当 rest（原样显示）；
 * 最后只对上一个词、前面又删了一段时（例如刚写出的"的"对上了后面某个"的"），这个词也先不算对上，免得中间一段闪成删除。
 */
function toPieces(original: string, suggested: string, streaming = false): { pieces: Piece[]; rest: string } {
  const pieces: Piece[] = [];
  let n = 0;
  for (const part of diffArrays(splitWords(original), splitWords(suggested))) {
    const text = part.value.join("");
    const last = pieces.at(-1);
    if (!part.added && !part.removed) {
      pieces.push({ type: "same", text });
      continue;
    }
    let change = last?.type === "change" ? last : undefined;
    if (!change) {
      const gap = pieces.at(-1);
      const before = pieces.at(-2);
      if (gap?.type === "same" && /^\s+$/.test(gap.text) && before?.type === "change") {
        pieces.pop();
        before.removed += gap.text;
        before.added += gap.text;
        change = before;
      } else {
        change = { type: "change", id: `c${n++}`, removed: "", added: "" };
        pieces.push(change);
      }
    }
    if (part.removed) change.removed += text;
    else change.added += text;
  }
  let rest = "";
  if (streaming) {
    const last = pieces.at(-1);
    if (last?.type === "change") {
      rest = last.removed;
      last.removed = "";
      if (!last.added) pieces.pop();
    }
    const tail = pieces.at(-1);
    const before = pieces.at(-2);
    if (tail?.type === "same" && splitWords(tail.text).length === 1 && before?.type === "change" && before.removed) {
      pieces.pop();
      rest = before.removed + tail.text + rest;
      before.removed = "";
      before.added += tail.text;
    }
  }
  return { pieces, rest };
}

const textOf = (pieces: Piece[], decisions: Record<string, Decision>) =>
  pieces.map((p) => (p.type === "same" ? p.text : decisions[p.id] === "accept" ? p.added : p.removed)).join("");

/**
 * 按词展示行内文本差异，并提供逐处或批量接受、拒绝及操作撤销工具栏。
 *
 * @promote original, suggested, onChange, onDone
 */
export function InlineDiff({ original, suggested, isStreaming = false, onChange, onDone, "aria-label": ariaLabelProp, className }: InlineDiffProps) {
  const t = useStrings(inlineDiffStrings);
  const ariaLabel = ariaLabelProp === undefined ? t.label : ariaLabelProp;
  const hintId = useId();
  const { pieces, rest } = useMemo(() => toPieces(original, suggested, isStreaming), [original, suggested, isStreaming]);
  const changes = pieces.filter((p): p is Extract<Piece, { type: "change" }> => p.type === "change");

  // 原文或建议换了：重新开始
  const [source, setSource] = useState(pieces);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [history, setHistory] = useState<string[][]>([]);
  if (source !== pieces) {
    setSource(pieces);
    setDecisions({});
    setHistory([]);
  }

  const refs = useRef(new Map<string, HTMLSpanElement>());
  const toolbarRef = useRef<HTMLDivElement>(null);
  const focusNext = useRef<string | "toolbar" | null>(null);
  const pending = changes.filter((c) => !decisions[c.id]);

  useEffect(() => {
    const target = focusNext.current;
    focusNext.current = null;
    if (target === "toolbar") toolbarRef.current?.querySelector<HTMLElement>("button:not([disabled])")?.focus();
    else if (target) refs.current.get(target)?.focus();
  }, [decisions]);

  // 生成结束时播报一次有几处修改
  const wasStreaming = useRef(isStreaming);
  useEffect(() => {
    if (wasStreaming.current && !isStreaming) announce(t.finished({ count: changes.length }));
    wasStreaming.current = isStreaming;
  }, [isStreaming, changes.length]);

  const commit = (next: Record<string, Decision>, batch: string[] | null, message: string) => {
    setDecisions(next);
    setHistory((h) => (batch ? [...h, batch] : h.slice(0, -1)));
    const text = textOf(pieces, next);
    onChange?.(text);
    const left = changes.filter((c) => !next[c.id]).length;
    announce(left ? `${message}${t.sep}${t.left({ count: left })}` : `${message}${t.sep}${t.allReviewed}`);
    if (!left && changes.length) onDone?.(text);
  };

  const decide = (id: string, value: Decision) => {
    const i = pending.findIndex((c) => c.id === id);
    const after = pending[i + 1] ?? pending[i - 1];
    focusNext.current = after ? after.id : "toolbar";
    commit({ ...decisions, [id]: value }, [id], value === "accept" ? t.accepted : t.rejected);
  };
  const decideAll = (value: Decision) => {
    const ids = pending.map((c) => c.id);
    focusNext.current = "toolbar";
    commit({ ...decisions, ...Object.fromEntries(ids.map((id) => [id, value])) }, ids, value === "accept" ? t.acceptedAll : t.rejectedAll);
  };
  const undo = () => {
    const last = history.at(-1);
    if (!last) return;
    const next = { ...decisions };
    for (const id of last) delete next[id];
    focusNext.current = last[0] ?? null;
    commit(next, null, t.undone);
  };

  /** 上一处 / 下一处：从现在聚焦（或最后聚焦）的那一处数起 */
  const last = useRef<string | null>(null);
  const move = (step: 1 | -1) => {
    if (!pending.length) return;
    const order = changes.map((c) => c.id);
    const from = last.current ? order.indexOf(last.current) : step === 1 ? -1 : order.length;
    const candidates = step === 1 ? pending.filter((c) => order.indexOf(c.id) > from) : pending.filter((c) => order.indexOf(c.id) < from).reverse();
    const target = candidates[0] ?? (step === 1 ? pending[0] : pending.at(-1));
    if (target) refs.current.get(target.id)?.focus();
  };

  const label = (c: { removed: string; added: string }) =>
    c.removed.trim() && c.added.trim()
      ? t.replace({ removed: c.removed.trim(), added: c.added.trim() })
      : c.added.trim()
        ? t.insert({ added: c.added.trim() })
        : t.remove({ removed: c.removed.trim() });

  return (
    <div role="group" aria-label={ariaLabel} aria-busy={isStreaming || undefined} className={className ? `ui-inline-diff ${className}` : "ui-inline-diff"}>
      {isStreaming ? (
        <div className="ui-inline-diff__toolbar">
          <span className="ui-inline-diff__status">{t.streaming}</span>
        </div>
      ) : (
        <Toolbar ref={toolbarRef} aria-label={t.toolbar} className="ui-inline-diff__toolbar">
          <span className="ui-inline-diff__status">{!changes.length ? t.noChanges : pending.length ? t.left({ count: pending.length }) : t.reviewed}</span>
          {pending.length ? (
            <>
              <Button size="sm" variant="ghost" icon={<ChevronUpIcon />} aria-label={t.prev} onPress={() => move(-1)} />
              <Button size="sm" variant="ghost" icon={<ChevronDownIcon />} aria-label={t.next} onPress={() => move(1)} />
              <Button size="sm" variant="ghost" icon={<XIcon />} onPress={() => decideAll("reject")}>
                {t.rejectAll}
              </Button>
              <Button size="sm" variant="secondary" icon={<CheckIcon />} onPress={() => decideAll("accept")}>
                {t.acceptAll}
              </Button>
            </>
          ) : null}
          {history.length ? (
            <Button size="sm" variant="ghost" icon={<RegenerateIcon />} onPress={undo}>
              {t.undo}
            </Button>
          ) : null}
        </Toolbar>
      )}

      <span id={hintId} hidden>
        {t.hint}
      </span>
      <div className="ui-inline-diff__text">
        {pieces.map((p) => {
          if (p.type === "same") return p.text;
          // 生成中：只显示，不能聚焦、不能处理
          if (isStreaming)
            return (
              <span key={p.id}>
                {p.removed ? <del className="ui-inline-diff__del">{p.removed}</del> : null}
                {p.added ? <ins className="ui-inline-diff__ins">{p.added}</ins> : null}
              </span>
            );
          const decision = decisions[p.id];
          if (decision) return <span key={p.id}>{decision === "accept" ? p.added : p.removed}</span>;
          return (
            <Change
              key={p.id}
              label={label(p)}
              hintId={hintId}
              removed={p.removed}
              added={p.added}
              onFocus={() => (last.current = p.id)}
              onDecide={(value) => decide(p.id, value)}
              changeRef={(el) => {
                if (el) refs.current.set(p.id, el);
                else refs.current.delete(p.id);
              }}
            />
          );
        })}
        {isStreaming ? <span className="ui-inline-diff__caret" aria-hidden="true" /> : null}
        {rest ? <span className="ui-inline-diff__rest">{rest}</span> : null}
      </div>
    </div>
  );
}

interface ChangeProps {
  label: string;
  hintId: string;
  removed: string;
  added: string;
  onFocus: () => void;
  onDecide: (value: Decision) => void;
  changeRef: Ref<HTMLSpanElement>;
}

/**
 * 一处还没处理的改动。是行内文字的一部分（span，才能跟着文字换行），用 React Aria 的 hooks 处理焦点、按键和悬停：
 * 读屏读出改了什么，键盘 Y / N 处理；鼠标用浮在上方的两个按钮
 */
function Change({ label, hintId, removed, added, onFocus, onDecide, changeRef }: ChangeProps) {
  const t = useStrings(inlineDiffStrings);
  // 悬停或焦点在这一处（含浮出的按钮）时显示接受 / 拒绝：鼠标按下按钮时焦点短暂移过去，按钮不能因此消失
  const [hovered, setHovered] = useState(false);
  const [focusWithin, setFocusWithin] = useState(false);
  const isShown = hovered || focusWithin;
  // 浮出的按钮超出审阅区右边时，改成和改动的右边对齐
  const actionsRef = useRef<HTMLSpanElement>(null);
  const [alignEnd, setAlignEnd] = useState(false);
  useLayoutEffect(() => {
    const el = actionsRef.current;
    if (!isShown || !el) return setAlignEnd(false);
    const box = el.closest(".ui-inline-diff")?.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    if (box && (rect.right > box.right || rect.left < box.left)) setAlignEnd(true);
  }, [isShown]);
  const { focusProps, isFocusVisible } = useFocusRing();
  const { hoverProps } = useHover({ onHoverChange: setHovered });
  const { focusWithinProps } = useFocusWithin({ onFocusWithinChange: setFocusWithin });
  const { keyboardProps } = useKeyboard({
    onKeyDown: (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isImeComposing(e)) return e.continuePropagation();
      const key = e.key.toLowerCase();
      if (key === "y" || key === "enter") {
        e.preventDefault();
        onDecide("accept");
      } else if (key === "n" || key === "backspace" || key === "delete") {
        e.preventDefault();
        onDecide("reject");
      } else e.continuePropagation();
    },
  });
  const changeProps = mergeProps(focusProps, keyboardProps, { onFocus });
  return (
    <span className="ui-inline-diff__anchor" {...mergeProps(hoverProps, focusWithinProps)}>
      <span
        {...changeProps}
        ref={changeRef}
        role="button"
        tabIndex={0}
        aria-label={label}
        aria-describedby={hintId}
        className="ui-inline-diff__change"
        data-current={isShown || undefined}
        data-focus-visible={isFocusVisible || undefined}
      >
        {removed ? <del className="ui-inline-diff__del">{removed}</del> : null}
        {added ? <ins className="ui-inline-diff__ins">{added}</ins> : null}
      </span>
      {isShown ? (
        // 鼠标用；键盘用 Y / N（按钮不进 Tab 顺序，读屏也不重复读）
        <span ref={actionsRef} className="ui-inline-diff__actions" aria-hidden="true" data-align={alignEnd ? "end" : undefined}>
          <AriaButton excludeFromTabOrder className="ui-inline-diff__action" data-kind="reject" onPress={() => onDecide("reject")}>
            <XIcon />
            {t.reject}
          </AriaButton>
          <AriaButton excludeFromTabOrder className="ui-inline-diff__action" data-kind="accept" onPress={() => onDecide("accept")}>
            <CheckIcon />
            {t.accept}
          </AriaButton>
        </span>
      ) : null}
    </span>
  );
}
