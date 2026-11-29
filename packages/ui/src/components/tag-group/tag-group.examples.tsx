"use client";

import { useState } from "react";
import type { Key, Selection } from "react-aria-components";
import { Tag, TagGroup } from "./tag-group";

const INITIAL = [
  { id: "critical", name: "危急值待复核" },
  { id: "stat", name: "生化急诊" },
  { id: "today", name: "今日标本" },
];

/**
 * 可移除的已选检验条件，点击删除按钮或聚焦后按 `Backspace` 移除，清空后展示空状态提示。
 */
export function Removable() {
  const [filters, setFilters] = useState(INITIAL);
  return (
    <TagGroup
      label="已选检验条件"
      items={filters}
      onRemove={(keys) => setFilters((list) => list.filter((f) => !keys.has(f.id)))}
      renderEmptyState={() => "暂无筛选条件"}
    >
      {(f) => <Tag>{f.name}</Tag>}
    </TagGroup>
  );
}

/**
 * 支持多选与禁用项的图纸专业筛选标签组。
 */
export function Selectable() {
  const [selected, setSelected] = useState<Selection>(new Set<Key>(["arch"]));
  return (
    <TagGroup label="图纸专业" selectionMode="multiple" selectedKeys={selected} onSelectionChange={setSelected}>
      <Tag id="arch">建筑施工图</Tag>
      <Tag id="struct">结构施工图</Tag>
      <Tag id="plumbing">给排水</Tag>
      <Tag id="hvac" isDisabled>
        暖通空调
      </Tag>
    </TagGroup>
  );
}

/**
 * 对比 `sm` 与 `md` 两种标签尺寸。
 */
export function Sizes() {
  return (
    <div>
      <TagGroup size="sm" aria-label="标本加急标记">
        <Tag>急诊</Tag>
        <Tag>复检</Tag>
      </TagGroup>
      <TagGroup size="md" aria-label="标本加急标记">
        <Tag>急诊</Tag>
        <Tag>复检</Tag>
      </TagGroup>
    </div>
  );
}
