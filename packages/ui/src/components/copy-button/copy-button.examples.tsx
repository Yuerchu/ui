"use client";

import { Stack } from "../stack/stack";
import { TextField } from "../text-field/text-field";
import { CopyButton } from "./copy-button";

/**
 * 带文字按钮：默认随文案切换弹性收紧或展开宽度，避免“已复制”右侧留出大片空白；需要锁死宽度时传入 `keepWidth`。
 */
export function Basic() {
  return (
    <Stack direction="horizontal" gap={3} align="center" wrap>
      <CopyButton value="dpl_4Kq9v2" label="复制部署 ID" copiedMessage="已复制部署 ID" variant="secondary" size="sm" />
      <CopyButton value="dpl_4Kq9v2" label="复制部署 ID（固定宽度）" copiedMessage="已复制部署 ID" variant="secondary" size="sm" keepWidth />
    </Stack>
  );
}

/**
 * 仅图标模式：放置在只读输入框旁，`label` 仍作为读屏名称。
 */
export function WithField() {
  return (
    <Stack direction="horizontal" gap={2} align="end">
      <TextField label="API Key" value="sk-live-7f3a…c91e" isReadOnly />
      <CopyButton value="sk-live-7f3a92d0c91e" label="复制 API Key" iconOnly size="md" />
    </Stack>
  );
}

/**
 * 动态获取内容：`value` 可传入返回 Promise 的函数（此处模拟生成 24 小时有效的邀请链接）。
 */
export function AsyncValue() {
  return (
    <CopyButton
      label="复制邀请链接"
      copiedMessage="已复制邀请链接"
      variant="ghost"
      value={() => new Promise<string>((resolve) => setTimeout(() => resolve("https://ui.yxqi.cn/invite/7Hc2"), 300))}
    />
  );
}
