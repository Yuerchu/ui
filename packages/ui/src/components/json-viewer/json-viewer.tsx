"use client";

import type { ReactNode } from "react";
import { useMemo, useRef, useState } from "react";
import type { Key } from "react-aria-components";
import { announce } from "../../lib/announce";
import { isImeComposing } from "../../lib/ime";
import { ChevronDownIcon, ChevronUpIcon } from "../../lib/icons";
import { Button } from "../button/button";
import { CopyButton } from "../copy-button/copy-button";
import { SearchField } from "../search-field/search-field";
import { Tree, TreeItem } from "../tree/tree";
import { useStrings } from "../../lib/i18n";
import { jsonViewerStrings } from "./json-viewer.strings";
import "./json-viewer.css";

/**
 * 将已解析的 JSON 数据渲染为可折叠树形视图，支持路径复制、百项分批加载与关键字搜索跳转。
 *
 * @packageDocumentation
 * @category 展示
 * @status 实验中
 */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

/** 一个数组、对象一次最多显示多少项，多的点“显示更多” */
const PAGE = 100;

export interface JsonViewerProps {
  /** 已解析的数据值（例如 `JSON.parse` 的结果），而非原始 JSON 字符串。 */
  value: unknown;
  /**
   * 初始默认展开的层级深度，`0` 表示仅显示根节点。
   * @default 1
   */
  defaultExpandDepth?: number;
  /**
   * 树形视图的可访问名称，用于说明当前数据的用途。
   * @default "JSON"
   */
  "aria-label"?: string;
  /** 是否在顶部显示键名与值的关键字搜索栏。 */
  searchable?: boolean;
  /** 自定义类名。 */
  className?: string;
}

interface Match {
  path: string;
  /** 从根到它的父节点的路径（要展开的） */
  ancestors: string[];
  /** 在父节点里排第几（超过一页时要放开分页） */
  index: number;
}

/** 按键名、值找（不分大小写），按文档顺序 */
function findMatches(v: unknown, query: string, path = "$", ancestors: string[] = [], index = 0, key: string | number | null = null): Match[] {
  const hit =
    (key !== null && String(key).toLowerCase().includes(query)) ||
    (!isBranch(v) && (v === null ? "null" : String(v)).toLowerCase().includes(query));
  const self: Match[] = hit ? [{ path, ancestors, index }] : [];
  if (!isBranch(v)) return self;
  const entries = Array.isArray(v) ? v.map((c, i) => [i, c] as const) : Object.entries(v);
  return [...self, ...entries.flatMap(([k, c], i) => findMatches(c, query, childPath(path, k), [...ancestors, path], i, k))];
}

/** 文字里命中的部分用 <mark> 标出 */
function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const lower = text.toLowerCase();
  const parts: ReactNode[] = [];
  let at = 0;
  for (let i = lower.indexOf(query); i >= 0; i = lower.indexOf(query, i + query.length)) {
    if (i > at) parts.push(text.slice(at, i));
    parts.push(
      <mark key={i} className="ui-json__mark">
        {text.slice(i, i + query.length)}
      </mark>,
    );
    at = i + query.length;
  }
  parts.push(text.slice(at));
  return <>{parts}</>;
}

const isBranch = (v: unknown): v is Json[] | Record<string, Json> => typeof v === "object" && v !== null;

/** 一个值的一行显示：字符串带引号，对象、数组显示项数 */
function preview(v: unknown, t: (typeof jsonViewerStrings)["zh-CN"]): { text: string; type: string } {
  if (v === null) return { text: "null", type: "null" };
  if (Array.isArray(v)) return { text: `[ ${t.items({ count: v.length })} ]`, type: "array" };
  if (typeof v === "object") return { text: `{ ${t.items({ count: Object.keys(v).length })} }`, type: "object" };
  if (typeof v === "string") return { text: JSON.stringify(v.length > 200 ? `${v.slice(0, 200)}…` : v), type: "string" };
  return { text: String(v), type: typeof v };
}

/** 路径：$.items[0].name 这种写法，同时用作树节点的 id */
const childPath = (path: string, key: string | number) =>
  typeof key === "number" ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;

function expandedKeys(v: unknown, depth: number, path = "$"): string[] {
  if (!isBranch(v) || depth <= 0) return [];
  const entries = Array.isArray(v) ? v.map((c, i) => [i, c] as const) : Object.entries(v);
  return [path, ...entries.slice(0, PAGE).flatMap(([k, c]) => expandedKeys(c, depth - 1, childPath(path, k)))];
}

/**
 * 基于 Tree 的结构化 JSON 浏览组件，支持行内 JSONPath 值复制与超百项分批展示（“显示另外 N 项”）。
 */
export function JsonViewer({ value, defaultExpandDepth = 1, "aria-label": ariaLabel = "JSON", searchable = false, className }: JsonViewerProps) {
  const t = useStrings(jsonViewerStrings);
  const initial = useMemo(() => expandedKeys(value, defaultExpandDepth), [value, defaultExpandDepth]);
  const [expanded, setExpanded] = useState<Set<Key>>(() => new Set(initial));
  const [limits, setLimits] = useState<Record<string, number>>({});
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const q = query.trim().toLowerCase();
  const matches = useMemo(() => (q ? findMatches(value, q) : []), [value, q]);
  const current = matches.length ? matches[Math.min(cursor, matches.length - 1)] : undefined;
  const treeRef = useRef<HTMLDivElement>(null);

  /** 跳到第 i 个：展开祖先、放开分页、滚进可见范围 */
  const goTo = (i: number, list = matches) => {
    const m = list[i];
    if (!m) return;
    setCursor(i);
    setExpanded((old) => new Set([...old, ...m.ancestors]));
    const parent = m.ancestors.at(-1);
    if (parent && m.index >= (limits[parent] ?? PAGE)) setLimits((l) => ({ ...l, [parent]: Math.ceil((m.index + 1) / PAGE) * PAGE }));
    announce(t.position({ current: i + 1, total: list.length }));
    requestAnimationFrame(() => treeRef.current?.querySelector(`[data-path="${CSS.escape(m.path)}"]`)?.scrollIntoView({ block: "nearest" }));
  };

  const render = (key: string | number | null, v: unknown, path: string): ReactNode => {
    const { text, type } = preview(v, t);
    const label = (
      <span className="ui-json__row" data-path={path} data-current={current?.path === path || undefined}>
        {key !== null ? (
          <span className="ui-json__key">
            <Highlight text={typeof key === "number" ? String(key) : JSON.stringify(key)} query={q} />
          </span>
        ) : null}
        {key !== null ? <span className="ui-json__colon">:</span> : null}
        <span className="ui-json__value" data-type={type}>
          {isBranch(v) ? text : <Highlight text={text} query={q} />}
        </span>
      </span>
    );
    const copy = isBranch(v) ? JSON.stringify(v, null, 2) : typeof v === "string" ? v : String(v);
    const actions = <CopyButton value={copy} label={t.copy({ path })} iconOnly variant="ghost" copiedMessage={t.copied} />;
    const textValue = `${key ?? t.root}: ${text}`;
    if (!isBranch(v)) return <TreeItem key={path} id={path} label={label} textValue={textValue} actions={actions} />;
    const entries = Array.isArray(v) ? v.map((c, i) => [i, c] as const) : Object.entries(v);
    const limit = limits[path] ?? PAGE;
    const rest = entries.length - limit;
    return (
      <TreeItem key={path} id={path} label={label} textValue={textValue} actions={actions}>
        {entries.slice(0, limit).map(([k, c]) => render(k, c, childPath(path, k)))}
        {rest > 0 ? (
          <TreeItem
            key={`${path}#more`}
            id={`${path}#more`}
            label={<span className="ui-json__more">{t.more({ count: rest })}</span>}
            textValue={t.more({ count: rest })}
          />
        ) : null}
      </TreeItem>
    );
  };

  const tree = (
    <Tree
      aria-label={ariaLabel}
      className={className && !searchable ? `ui-json ${className}` : "ui-json"}
      expandedKeys={expanded}
      onExpandedChange={setExpanded}
      onAction={(id) => {
        const k = String(id);
        if (!k.endsWith("#more")) return;
        const path = k.slice(0, -"#more".length);
        setLimits((l) => ({ ...l, [path]: (l[path] ?? PAGE) + PAGE }));
      }}
    >
      {render(null, value, "$")}
    </Tree>
  );
  if (!searchable) return tree;
  return (
    <div className={className ? `ui-json-search ${className}` : "ui-json-search"}>
      <div className="ui-json__toolbar">
        <SearchField
          aria-label={t.search}
          placeholder={t.search}
          size="sm"
          value={query}
          onChange={(v) => {
            setQuery(v);
            const list = v.trim() ? findMatches(value, v.trim().toLowerCase()) : [];
            // 所有命中的节点都展开（不只第一个）
            if (list.length) setExpanded((old) => new Set([...old, ...list.flatMap((m) => m.ancestors)]));
            if (list.length) goTo(0, list);
            else setCursor(0);
          }}
          onKeyDown={(e) => {
            if (isImeComposing(e) || e.key !== "Enter" || !matches.length) return e.continuePropagation();
            e.preventDefault();
            const i = matches.indexOf(current!);
            goTo((i + (e.shiftKey ? matches.length - 1 : 1)) % matches.length);
          }}
          className="ui-json__search"
        />
        {q ? <span className="ui-json__count">{matches.length ? t.count({ current: matches.indexOf(current!) + 1, total: matches.length }) : t.none}</span> : null}
        <Button size="sm" variant="ghost" icon={<ChevronUpIcon />} aria-label={t.prev} isDisabled={!matches.length} onPress={() => goTo((matches.indexOf(current!) + matches.length - 1) % matches.length)} />
        <Button size="sm" variant="ghost" icon={<ChevronDownIcon />} aria-label={t.next} isDisabled={!matches.length} onPress={() => goTo((matches.indexOf(current!) + 1) % matches.length)} />
      </div>
      <div ref={treeRef}>{tree}</div>
    </div>
  );
}
