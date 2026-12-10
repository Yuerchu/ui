"use client";

import { useState } from "react";
import { LinkIcon, PanelLeftIcon, PenIcon, ThumbsUpIcon } from "../../lib/icons";
import { ToggleButton } from "./toggle-button";
import { Stack } from "../stack/stack";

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
    <Stack direction="horizontal">
      <ToggleButton>固定到工具栏</ToggleButton>
      <ToggleButton defaultSelected defaultCount={3} isDisabled>已锁定的归档标记</ToggleButton>
    </Stack>
  );
}

/** 只有图标的工具栏开关（面板开关、格式按钮等），演示未选中、选中与禁用三种状态；纯图标时必须提供 aria-label。 */
export function IconOnly() {
  return (
    <Stack direction="horizontal" gap={2}>
      <ToggleButton variant="ghost" size="sm" icon={<PanelLeftIcon />} aria-label="显示变更面板" />
      <ToggleButton variant="ghost" size="sm" defaultSelected icon={<LinkIcon />} aria-label="同步滚动预览" />
      <ToggleButton variant="secondary" size="sm" icon={<PenIcon />} aria-label="批注模式" isDisabled />
    </Stack>
  );
}
