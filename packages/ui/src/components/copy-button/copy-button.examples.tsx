"use client";

import { TextField } from "../text-field/text-field";
import { CopyButton } from "./copy-button";

/**
 * 带文字按钮：点击后切换为“已复制”，期间按钮宽度保持不变。
 */
export function Basic() {
  return <CopyButton value="dpl_4Kq9v2" label="复制部署 ID" copiedMessage="已复制部署 ID" variant="secondary" size="sm" />;
}

/**
 * 仅图标模式：放置在只读输入框旁，`label` 仍作为读屏名称。
 */
export function WithField() {
  return (
    <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-end", gap: 8 }}>
      <TextField label="API Key" value="sk-live-7f3a…c91e" isReadOnly />
      <CopyButton value="sk-live-7f3a92d0c91e" label="复制 API Key" iconOnly size="md" />
    </div>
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
