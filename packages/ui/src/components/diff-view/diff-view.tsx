"use client";

import { diffLines } from "diff";
import type { ReactNode, Ref } from "react";
import { Fragment, useMemo, useState } from "react";
import { useFocusRing, VisuallyHidden } from "react-aria";
import { Button } from "../button/button";
import { FileIcon } from "../file-icon/file-icon";
import { useStrings } from "../../lib/i18n";
import { diffViewStrings } from "./diff-view.strings";
import "./diff-view.css";

/**
 * 按行对比两段文本的差异，标记新增与删除行并折叠未改动上下文。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

export interface DiffViewProps {
  /** 改动前的原始文本。 */
  oldText: string;
  /** 改动后的新文本。 */
  newText: string;
  /**
   * 对比视图的排列方式：`unified` 为单列上下排列，`split` 为左右两列对照（适合宽屏或改动较多时）。
   * @default "unified"
   */
  layout?: "unified" | "split";
  /** 顶部展示的文件名，同时决定文件图标与增删统计栏标题。 */
  filename?: string;
  /**
   * 改动行前后各保留的未改动上下文行数，超出部分自动折叠。
   * @default 3
   */
  context?: number;
  /** 对比区域的可访问名称，默认依次回退为 `filename` 与“改动”。 */
  "aria-label"?: string;
  /** 自定义类名。 */
  className?: string;
  /** 根元素的 DOM 引用。 */
  ref?: Ref<HTMLDivElement>;
}

type LineType = "same" | "add" | "del";

interface Line {
  type: LineType;
  text: string;
  /** 在改动前 / 改动后的行号（新增的行没有旧行号，删除的行没有新行号） */
  oldNo?: number;
  newNo?: number;
}

/** 一段：要么是一行改动 / 保留的上下文，要么是折起来的一串没改的行 */
type Segment = { kind: "line"; line: Line } | { kind: "fold"; id: number; lines: Line[] };

/** 按行比较，拆成一行一项（diffLines 给的是连续的块） */
function toLines(oldText: string, newText: string): Line[] {
  const lines: Line[] = [];
  let oldNo = 1;
  let newNo = 1;
  // 末尾统一补上换行：不然最后一行没有换行、后面又加了内容时，这一行会被当成删了又加
  const end = (t: string) => (t === "" || t.endsWith("\n") ? t : `${t}\n`);
  for (const part of diffLines(end(oldText), end(newText))) {
    const texts = part.value.replace(/\n$/, "").split("\n");
    for (const text of texts) {
      if (part.added) lines.push({ type: "add", text, newNo: newNo++ });
      else if (part.removed) lines.push({ type: "del", text, oldNo: oldNo++ });
      else lines.push({ type: "same", text, oldNo: oldNo++, newNo: newNo++ });
    }
  }
  return lines;
}

/** 没改的行只在改动前后各留 context 行，其余折起来（折起来的少于 2 行时不折，直接显示更省事） */
function toSegments(lines: Line[], context: number): Segment[] {
  const near = lines.map(() => false);
  lines.forEach((line, i) => {
    if (line.type === "same") return;
    for (let j = Math.max(0, i - context); j <= Math.min(lines.length - 1, i + context); j++) near[j] = true;
  });
  const segments: Segment[] = [];
  let run: Line[] = [];
  let id = 0;
  const flush = () => {
    if (run.length >= 2) segments.push({ kind: "fold", id: id++, lines: run });
    else for (const line of run) segments.push({ kind: "line", line });
    run = [];
  };
  lines.forEach((line, i) => {
    if (line.type === "same" && !near[i]) run.push(line);
    else {
      flush();
      segments.push({ kind: "line", line });
    }
  });
  flush();
  return segments;
}

/** 左右两列：删除和新增成对放在同一行，少的一边留空 */
function toPairs(lines: Line[]): [Line | null, Line | null][] {
  const pairs: [Line | null, Line | null][] = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i]!;
    if (line.type === "same") {
      pairs.push([line, line]);
      i++;
      continue;
    }
    const dels: Line[] = [];
    const adds: Line[] = [];
    while (i < lines.length && lines[i]!.type === "del") dels.push(lines[i++]!);
    while (i < lines.length && lines[i]!.type === "add") adds.push(lines[i++]!);
    for (let k = 0; k < Math.max(dels.length, adds.length); k++) pairs.push([dels[k] ?? null, adds[k] ?? null]);
  }
  return pairs;
}

const MARK: Record<LineType, string> = { same: "", add: "+", del: "−" };

function Code({ line }: { line: Line }) {
  const t = useStrings(diffViewStrings);
  return (
    <td className="ui-diff__code" data-type={line.type}>
      {/* 读屏不读“+”“−”符号，读“新增：”“删除：” */}
      {line.type !== "same" ? <VisuallyHidden>{t[line.type]}</VisuallyHidden> : null}
      {line.text || "​"}
    </td>
  );
}

/**
 * 基于行级差异算法的文本对比视图，支持单列与双列对照、上下文折叠展开及高对比度样式适配。
 *
 * @promote oldText, newText, layout, filename, context
 */
export function DiffView({ oldText, newText, layout = "unified", filename, context = 3, "aria-label": ariaLabel, className, ref }: DiffViewProps) {
  const t = useStrings(diffViewStrings);
  const lines = useMemo(() => toLines(oldText, newText), [oldText, newText]);
  const segments = useMemo(() => toSegments(lines, context), [lines, context]);
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const added = lines.filter((l) => l.type === "add").length;
  const removed = lines.filter((l) => l.type === "del").length;
  const { focusProps, isFocusVisible } = useFocusRing();
  const columns = layout === "split" ? 6 : 4;

  const renderLines = (part: Line[], key: string) =>
    layout === "split"
      ? toPairs(part).map(([left, right], i) => (
          <tr key={`${key}-${i}`} className="ui-diff__row">
            <td className="ui-diff__num" data-type={left?.type}>
              {left?.oldNo}
            </td>
            <td className="ui-diff__mark" data-type={left?.type} aria-hidden="true">
              {left && left.type !== "same" ? MARK[left.type] : ""}
            </td>
            {left ? <Code line={left} /> : <td className="ui-diff__code" data-empty="" />}
            <td className="ui-diff__num" data-type={right?.type} data-side="new">
              {right?.newNo}
            </td>
            <td className="ui-diff__mark" data-type={right?.type} aria-hidden="true">
              {right && right.type !== "same" ? MARK[right.type] : ""}
            </td>
            {right ? <Code line={right} /> : <td className="ui-diff__code" data-empty="" />}
          </tr>
        ))
      : part.map((line, i) => (
          <tr key={`${key}-${i}`} className="ui-diff__row" data-type={line.type}>
            <td className="ui-diff__num">{line.oldNo}</td>
            <td className="ui-diff__num">{line.newNo}</td>
            <td className="ui-diff__mark" aria-hidden="true">
              {MARK[line.type]}
            </td>
            <Code line={line} />
          </tr>
        ));

  // 连续的普通行一起渲染（左右两列时删除和新增要成对排）
  const rows: ReactNode[] = [];
  let pending: Line[] = [];
  const flushPending = (key: string) => {
    if (pending.length) rows.push(<Fragment key={key}>{renderLines(pending, key)}</Fragment>);
    pending = [];
  };
  segments.forEach((segment, i) => {
    if (segment.kind === "line") {
      pending.push(segment.line);
      return;
    }
    if (expanded.has(segment.id)) {
      pending.push(...segment.lines);
      return;
    }
    flushPending(`p${i}`);
    rows.push(
      <tr key={`f${segment.id}`} className="ui-diff__fold">
        <td colSpan={columns}>
          <Button variant="ghost" size="sm" onPress={() => setExpanded((s) => new Set(s).add(segment.id))}>
            {t.expand({ count: segment.lines.length })}
          </Button>
        </td>
      </tr>,
    );
  });
  flushPending("end");

  const stats = (
    <span className="ui-diff__stats">
      <span className="ui-diff__added" aria-hidden="true">
        +{added}
      </span>
      <span className="ui-diff__removed" aria-hidden="true">
        −{removed}
      </span>
      <VisuallyHidden>
        {t.summary({ added, removed })}
      </VisuallyHidden>
    </span>
  );

  return (
    <div ref={ref} className={className ? `ui-diff ${className}` : "ui-diff"} data-layout={layout}>
      <div className="ui-diff__header">
        {filename ? (
          <span className="ui-diff__file">
            <FileIcon name={filename} size="sm" />
            <span className="ui-diff__filename">{filename}</span>
          </span>
        ) : null}
        {stats}
      </div>
      {added === 0 && removed === 0 ? (
        <p className="ui-diff__empty">{t.empty}</p>
      ) : (
        // 横向滚动的区域要能用键盘聚焦，否则键盘用户看不到超出的部分
        <div
          {...focusProps}
          className="ui-diff__scroll"
          role="region"
          aria-label={ariaLabel ?? filename ?? t.label}
          tabIndex={0}
          data-focus-visible={isFocusVisible || undefined}
        >
          <table className="ui-diff__table">
            <tbody>{rows}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
