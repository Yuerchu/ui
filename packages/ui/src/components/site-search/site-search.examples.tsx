"use client";

import { useEffect, useState } from "react";
import { Link } from "../link/link";
import { SiteHeader, SiteNavLink } from "../site-header/site-header";
import { SiteSearch } from "./site-search";

const WORDS = [
  "地下室结构配筋图",
  "结构梁柱节点详图",
  "幕墙预埋件详图",
  "消防给排水系统图",
  "给排水立管大样",
  "钢结构焊缝连接图",
  "钢结构屋面檩条图",
  "装配式叠合板图集",
  "暖通空调平面图",
  "人防工程口部详图",
];
const TRENDING = ["装配式叠合板图集", "地下室防水大样", "消防喷淋平面图", "幕墙节点详图", "钢结构屋面檩条图"];

function useSuggestions(query: string) {
  const [result, setResult] = useState<{ query: string; words: string[] }>({ query: "", words: [] });
  const q = query.trim();
  useEffect(() => {
    if (!q) return;
    const timer = setTimeout(() => setResult({ query: q, words: WORDS.filter((w) => w.includes(q)).slice(0, 6) }), 250);
    return () => clearTimeout(timer);
  }, [q]);
  return { suggestions: result.query === q ? result.words : [], isLoading: q !== "" && result.query !== q };
}

/**
 * 工程图档检索框，聚焦显示最近搜索与热门词条，输入“结构”或“给排水”可触发异步联想。
 */
export function Basic() {
  const [query, setQuery] = useState("");
  const [history, setHistory] = useState(["消防给排水系统图", "地下室结构配筋图"]);
  const [searched, setSearched] = useState<string | null>(null);
  const { suggestions, isLoading } = useSuggestions(query);
  return (
    <div style={{ display: "grid", gap: "var(--space-3)", width: "min(100%, 28rem)" }}>
      <SiteSearch
        size="md"
        placeholder="搜索图纸名称、图号或规范"
        value={query}
        onChange={setQuery}
        history={history}
        onClearHistory={() => setHistory([])}
        trending={TRENDING}
        suggestions={suggestions}
        isLoading={isLoading}
        onSubmit={(q) => {
          setSearched(q);
          setHistory((h) => [q, ...h.filter((x) => x !== q)].slice(0, 5));
        }}
      />
      <p>{searched ? `已搜索：${searched}` : "尚未提交搜索"}</p>
    </div>
  );
}

/**
 * 嵌入站点顶栏操作区的小尺寸搜索框（`size="sm"`）。
 */
export function InHeader() {
  const [query, setQuery] = useState("");
  const { suggestions, isLoading } = useSuggestions(query);
  return (
    <div style={{ width: "100%" }}>
      <SiteHeader
        brand={
          <Link variant="standalone" href="#">
            <strong>图档中心</strong>
          </Link>
        }
        actions={
          <SiteSearch
            size="sm"
            placeholder="搜索图档"
            value={query}
            onChange={setQuery}
            trending={TRENDING}
            suggestions={suggestions}
            isLoading={isLoading}
            onSubmit={() => {}}
          />
        }
      >
        <SiteNavLink href="#library">项目图库</SiteNavLink>
        <SiteNavLink href="#standards">规范标准</SiteNavLink>
      </SiteHeader>
    </div>
  );
}
