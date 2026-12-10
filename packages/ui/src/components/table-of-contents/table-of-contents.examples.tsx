"use client";

import { useState } from "react";
import { TableOfContents } from "./table-of-contents";
import { Stack } from "../stack/stack";

const ITEMS = [
  { id: "general-notes", label: "结构设计总说明", level: 2 },
  { id: "foundation-plan", label: "基础平面布置图", level: 2 },
  { id: "rebar-detail", label: "配筋详图节点", level: 3 },
  { id: "as-built-stamp", label: "竣工图签章要求", level: 2 },
] as const;

/**
 * 施工图归档指南的页内目录；页面存在多个目录时，可通过 `aria-label` 加以区分。
 */
export function ThisPage() {
  return <TableOfContents variant="default" aria-label="施工图归档指南目录" items={[...ITEMS]} />;
}

/**
 * 页边浮动细条（`variant="rail"`）：收起时以不同长度的短横线表达层级与当前位置，悬停或按 `Tab` 聚焦后直接展开为浮层目录。
 */
export function Rail() {
  const [activeId, setActiveId] = useState("toc-rail-plan");
  return (
    <Stack direction="horizontal" justify="end" style={{ width: "100%", minHeight: 180, paddingBlock: "var(--space-2)" }}>
      <TableOfContents
        variant="rail"
        aria-label="对话大纲"
        activeId={activeId}
        onActiveChange={setActiveId}
        items={[
          { id: "toc-rail-context", label: "背景与约束", level: 2 },
          { id: "toc-rail-plan", label: "迁移批次划分", level: 2 },
          { id: "toc-rail-rollback", label: "灰度与回滚预案", level: 3 },
          { id: "toc-rail-verify", label: "验收指标清单", level: 2 },
        ]}
      />
    </Stack>
  );
}
