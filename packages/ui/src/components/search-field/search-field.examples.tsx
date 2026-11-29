"use client";

import { useState } from "react";
import { SearchField } from "./search-field";

const DEPARTMENTS = ["心血管内科", "呼吸与危重症医学科", "骨科", "眼科", "儿科", "皮肤科"];

/**
 * 门诊科室筛选：边输入边过滤列表，不展示可见标签时传入 `aria-label`，按 Esc 可快速清空。
 */
export function FilterList() {
  const [query, setQuery] = useState("");
  const results = DEPARTMENTS.filter((d) => d.includes(query.trim()));
  return (
    <div>
      <SearchField aria-label="搜索就诊科室" placeholder="输入科室名称" value={query} onChange={setQuery} />
      <p aria-live="polite">{query ? `找到 ${results.length} 个科室` : `共 ${DEPARTMENTS.length} 个科室`}</p>
      <ul>
        {results.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * 回车提交：通过 `onSubmit` 在按下回车后发起查询，适合请求服务端的搜索场景。
 */
export function SubmitOnEnter() {
  const [submitted, setSubmitted] = useState("");
  return (
    <div>
      <SearchField label="查询运单" placeholder="输入运单号后按回车" onSubmit={setSubmitted} />
      <p aria-live="polite">{submitted ? `正在查询：${submitted}` : ""}</p>
    </div>
  );
}

/**
 * 三种尺寸。
 */
export function Sizes() {
  return (
    <>
      <SearchField size="sm" aria-label="搜索（小号）" placeholder="小号" />
      <SearchField size="md" aria-label="搜索（中号）" placeholder="中号" />
      <SearchField size="lg" aria-label="搜索（大号）" placeholder="大号" />
    </>
  );
}
