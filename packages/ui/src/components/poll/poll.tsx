"use client";

import type { FormEvent } from "react";
import { useId, useState } from "react";
import { useNumberFormatter } from "react-aria";
import { announce } from "../../lib/announce";
import { useStrings } from "../../lib/i18n";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Checkbox, CheckboxGroup } from "../checkbox/checkbox";
import { Radio, RadioGroup } from "../radio-group/radio-group";
import { RelativeTime } from "../relative-time/relative-time";
import { pollStrings } from "./poll.strings";
import "./poll.css";

/**
 * 在文章或帖子中嵌入单选、多选或两方对决投票，并在投票后或截止后展示统计结果。
 *
 * @packageDocumentation
 * @category 表单
 * @status 实验中
 */

export interface PollOption {
  /** 选项唯一标识。 */
  id: string;
  /** 选项显示文本。 */
  label: string;
  /** 当前累计票数（包含当前用户）。 */
  votes: number;
}

export interface PollProps {
  /** 投票问题，同时作为整个区域与选项组的标题。 */
  question: string;
  /** 候选选项列表；`versus` 对决模式仅使用前两项。 */
  options: readonly PollOption[];
  /**
   * 展示形态：`list` 为纵向选项列表，`versus` 为两方并排对决按钮与分段比例条。
   * @default "list"
   */
  variant?: "list" | "versus";
  /**
   * 选择模式，对决形态固定为单选。
   * @default "single"
   */
  selectionMode?: "single" | "multiple";
  /** 多选模式下允许选择的最多选项数。 */
  maxSelections?: number;
  /** 当前用户已投出的选项 `id` 列表，非空时切换为结果视图。 */
  votedIds?: readonly string[];
  /** 提交投票的回调；返回 `false` 或抛出异常时保留选择并播报失败。 */
  onVote?: (ids: string[]) => void | boolean | Promise<void | boolean>;
  /** 是否已截止；为 `true` 时直接展示结果。 */
  isClosed?: boolean;
  /** 投票截止时间，用于展示相对倒计时。 */
  endsAt?: Date | number | string;
  /** 总参与人数；未传入时默认取各选项票数之和。 */
  voters?: number;
  /**
   * 问题标题的层级。
   * @default 3
   */
  headingLevel?: 2 | 3 | 4;
  /** 计算相对时间的基准时间。 */
  now?: Date | number | string;
  /** 自定义类名。 */
  className?: string;
}

/**
 * 嵌入内容中的投票组件，支持单选、限项多选、两方对决以及投票前后的状态播报。
 */
export function Poll({ question, options, variant = "list", selectionMode = "single", maxSelections, votedIds, onVote, isClosed = false, endsAt, voters, headingLevel = 3, now, className }: PollProps) {
  const t = useStrings(pollStrings);
  const count = useNumberFormatter();
  const percent = useNumberFormatter({ style: "percent", maximumFractionDigits: 0 });
  const headingId = useId();
  const Heading = `h${headingLevel}` as const;
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState(false);
  const isVersus = variant === "versus";
  const shown = isVersus ? options.slice(0, 2) : options;
  const total = shown.reduce((sum, o) => sum + o.votes, 0);
  const showResults = isClosed || (votedIds?.length ?? 0) > 0;
  const multiple = !isVersus && selectionMode === "multiple";
  const ratio = (o: PollOption) => (total ? o.votes / total : 0);
  const submit = async (ids: string[]) => {
    if (!ids.length || pending) return;
    setPending(true);
    let ok = true;
    try {
      ok = (await onVote?.(ids)) !== false;
    } catch {
      ok = false;
    }
    setPending(false);
    announce(ok ? t.voted : t.failed, ok ? "polite" : "assertive");
  };
  const rule = isVersus ? t.versus : multiple ? (maxSelections ? t.multiple({ max: count.format(maxSelections) }) : t.multipleAny) : t.single;
  return (
    <section aria-labelledby={headingId} className={className ? `ui-poll ${className}` : "ui-poll"} data-variant={variant}>
      <Heading id={headingId} className="ui-poll__question">
        {question}
      </Heading>
      <p className="ui-poll__meta">
        <span>{rule}</span>
        <span>{t.voters({ count: count.format(voters ?? total) })}</span>
        {isClosed ? <span>{t.closed}</span> : endsAt !== undefined ? (
          <span>
            {t.ends} <RelativeTime date={endsAt} now={now} />
          </span>
        ) : null}
      </p>
      {showResults ? (
        isVersus ? (
          <div className="ui-poll__versus-result">
            <ul className="ui-poll__versus-sides">
              {shown.map((o, i) => (
                <li key={o.id} data-side={i === 0 ? "a" : "b"}>
                  <span className="ui-poll__label">{o.label}</span>
                  <span className="ui-poll__numbers">{t.result({ percent: percent.format(ratio(o)), votes: count.format(o.votes) })}</span>
                  {votedIds?.includes(o.id) ? <Badge tone="accent" size="sm">{t.yours}</Badge> : null}
                </li>
              ))}
            </ul>
            <div className="ui-poll__split" aria-hidden="true">
              <span data-side="a" style={{ flexGrow: shown[0] ? Math.max(shown[0].votes, 0.0001) : 1 }} />
              <span data-side="b" style={{ flexGrow: shown[1] ? Math.max(shown[1].votes, 0.0001) : 1 }} />
            </div>
          </div>
        ) : (
          <ul className="ui-poll__results">
            {shown.map((o) => (
              <li key={o.id} className="ui-poll__result" data-yours={votedIds?.includes(o.id) || undefined}>
                <div className="ui-poll__row">
                  <span className="ui-poll__label">{o.label}</span>
                  {votedIds?.includes(o.id) ? <Badge tone="accent" size="sm">{t.yours}</Badge> : null}
                  <span className="ui-poll__numbers">{t.result({ percent: percent.format(ratio(o)), votes: count.format(o.votes) })}</span>
                </div>
                <span className="ui-poll__bar" aria-hidden="true">
                  <span style={{ inlineSize: `${ratio(o) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        )
      ) : isVersus ? (
        <div className="ui-poll__versus">
          {shown.map((o) => (
            <Button key={o.id} variant="secondary" size="lg" isPending={pending} onPress={() => submit([o.id])}>
              {o.label}
            </Button>
          ))}
        </div>
      ) : (
        <form
          className="ui-poll__form"
          onSubmit={(event: FormEvent) => {
            event.preventDefault();
            void submit(selected);
          }}
        >
          {multiple ? (
            <CheckboxGroup aria-labelledby={headingId} value={selected} onChange={setSelected}>
              {shown.map((o) => (
                <Checkbox key={o.id} value={o.id} isDisabled={maxSelections !== undefined && selected.length >= maxSelections && !selected.includes(o.id)}>
                  {o.label}
                </Checkbox>
              ))}
            </CheckboxGroup>
          ) : (
            <RadioGroup aria-labelledby={headingId} value={selected[0] ?? null} onChange={(value) => setSelected([value])}>
              {shown.map((o) => (
                <Radio key={o.id} value={o.id}>
                  {o.label}
                </Radio>
              ))}
            </RadioGroup>
          )}
          <Button type="submit" size="sm" isDisabled={!selected.length} isPending={pending}>
            {t.vote}
          </Button>
        </form>
      )}
    </section>
  );
}
