"use client";

import { useState } from "react";
import { ThumbsUpIcon } from "../../lib/icons";
import { ToggleButton } from "./toggle-button";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** 点击后乐观更新计数，待异步保存成功后保留新状态。 */
export function Basic() {
  return (
    <ToggleButton defaultCount={12} variant="secondary" size="md" icon={<ThumbsUpIcon />} onCommit={() => wait(500)}>
      点赞
    </ToggleButton>
  );
}

/** 模拟异步保存失败，按钮选中状态与计数会自动回退至原值。 */
export function Failure() {
  return (
    <ToggleButton defaultCount={8} variant="ghost" size="sm" onCommit={async () => { await wait(500); return false; }}>
      收藏
    </ToggleButton>
  );
}

/** 受控用法，保存成功后在 onChange 中同步更新外部状态。 */
export function Controlled() {
  const [selected, setSelected] = useState(true);
  const [count, setCount] = useState(20);
  return (
    <ToggleButton
      isSelected={selected}
      count={count}
      size="lg"
      onCommit={() => wait(400)}
      onChange={(next, total) => { setSelected(next); if (total !== null) setCount(total); }}
    >
      关注
    </ToggleButton>
  );
}

/** 不展示计数的插件工具栏固定按钮，以及禁用状态的已归档标记。 */
export function WithoutCountAndDisabled() {
  return (
    <div style={{ display: "flex", gap: "var(--space-3)" }}>
      <ToggleButton>固定到工具栏</ToggleButton>
      <ToggleButton defaultSelected defaultCount={3} isDisabled>已锁定的归档标记</ToggleButton>
    </div>
  );
}
