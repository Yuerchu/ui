"use client";

import { TableOfContents } from "./table-of-contents";

/**
 * 施工图归档指南的页内目录；页面存在多个目录时，可通过 `aria-label` 加以区分。
 */
export function ThisPage() {
  return (
    <TableOfContents
      aria-label="施工图归档指南目录"
      items={[
        { id: "general-notes", label: "结构设计总说明", level: 2 },
        { id: "foundation-plan", label: "基础平面布置图", level: 2 },
        { id: "rebar-detail", label: "配筋详图节点", level: 3 },
        { id: "as-built-stamp", label: "竣工图签章要求", level: 2 },
      ]}
    />
  );
}
